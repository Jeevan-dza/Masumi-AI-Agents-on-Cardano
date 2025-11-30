
import os
import sys
import time
import json
import math
import asyncio
import logging
import random
from datetime import datetime, timedelta
from dataclasses import dataclass
from typing import Tuple, Dict, Any, Optional

import numpy as np
import pandas as pd
import requests
from pycoingecko import CoinGeckoAPI

# real-time websocket client
import websockets

# TensorFlow / Keras
import tensorflow as tf
from tensorflow.keras import layers
from tensorflow.keras.models import Model
from tensorflow.keras.callbacks import EarlyStopping

# Sentiment fallback
try:
    from transformers import pipeline
    HAS_TRANSFORMERS = True
except Exception:
    HAS_TRANSFORMERS = False
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Optionally load .env
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    pass

# --- Configuration ---
SEED = 42
np.random.seed(SEED)
random.seed(SEED)
tf.random.set_seed(SEED)

SERIES_LEN = 60
FORECAST_HORIZON = 7
BATCH_SIZE = 32

COIN_ID = "cardano"  # CoinGecko coin id for ADA
VS_CURRENCY = "usd"

BINANCE_WS_SYMBOL = "adausdt"  # for websocket (lowercase)
BINANCE_WS_URL = f"wss://stream.binance.com:9443/ws/{BINANCE_WS_SYMBOL}@aggTrade"

# FIXED: read the environment variable name, do NOT pass the key string
BLOCKFROST_API_KEY = os.environ.get("BLOCKFROST_API_KEY")
BLOCKFROST_BASE = "https://cardano-mainnet.blockfrost.io/api/v0"

# Simple logger
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("masumi_transformer")

# --- Utilities: Data fetching ---

def _ms(ts: int) -> int:
    return int(ts * 1000)

def fetch_binance_klines_daily(symbol="ADAUSDT", start_ts: int = None, end_ts: int = None) -> pd.DataFrame:
    """
    Fetch daily klines from Binance REST API.
    start_ts, end_ts: epoch seconds. If None, Binance returns recent data.
    Returns DataFrame with Open/High/Low/Close indexed by Date.
    """
    base = "https://api.binance.com/api/v3/klines"
    params = {
        "symbol": symbol.upper(),
        "interval": "1d",
        "limit": 1000
    }
    # Binance accepts startTime/endTime in ms
    if start_ts:
        params["startTime"] = _ms(start_ts)
    if end_ts:
        params["endTime"] = _ms(end_ts)

    resp = requests.get(base, params=params, timeout=20)
    resp.raise_for_status()
    data = resp.json()
    # each row: [openTime, open, high, low, close, ...]
    rows = []
    for row in data:
        t = int(row[0]) // 1000
        date = datetime.utcfromtimestamp(t).date()
        rows.append({
            "Date": pd.to_datetime(date),
            "Open": float(row[1]),
            "High": float(row[2]),
            "Low": float(row[3]),
            "Close": float(row[4])
        })
    df = pd.DataFrame(rows).set_index("Date")
    # remove duplicates and sort
    df = df[~df.index.duplicated(keep='last')].sort_index()
    return df

def fetch_coin_gecko_ohlc(days: int = 730) -> pd.DataFrame:
    """
    Attempts to fetch OHLC from CoinGecko for days <= 365.
    If days > 365 or CoinGecko denies, fallback to Binance klines to get the requested timespan.
    """
    cg = CoinGeckoAPI()
    max_cg_days = 365
    log.info("Fetching historical market data (CoinGecko up to 365d, Binance fallback for >365d)...")

    if days <= max_cg_days:
        try:
            ohlc = cg.get_coin_ohlc_by_id(COIN_ID, VS_CURRENCY, days)
            df = pd.DataFrame(ohlc, columns=["timestamp", "Open", "High", "Low", "Close"])
            df['Date'] = pd.to_datetime(df['timestamp'], unit='ms')
            df.set_index('Date', inplace=True)
            df = df[['Open','High','Low','Close']]
            log.info(f"CoinGecko OHLC rows: {len(df)}")
            return df
        except Exception as e:
            log.warning("CoinGecko failed; will fallback to Binance: %s", e)

    # FALLBACK: Use Binance to fetch daily klines covering `days`
    end_dt = datetime.utcnow().date()
    start_dt = end_dt - timedelta(days=days - 1)
    start_ts = int(datetime.combine(start_dt, datetime.min.time()).timestamp())
    end_ts = int(datetime.combine(end_dt, datetime.min.time()).timestamp())

    total_days = (end_dt - start_dt).days + 1
    if total_days <= 1000:
        df = fetch_binance_klines_daily(symbol="ADAUSDT", start_ts=start_ts, end_ts=end_ts)
        log.info("Binance klines rows: %s", len(df))
        return df
    else:
        # page in chunks of up to 900 days
        segments = []
        cur_start = start_dt
        while cur_start <= end_dt:
            cur_end = min(cur_start + timedelta(days=899), end_dt)
            s_ts = int(datetime.combine(cur_start, datetime.min.time()).timestamp())
            e_ts = int(datetime.combine(cur_end, datetime.min.time()).timestamp())
            seg_df = fetch_binance_klines_daily(symbol="ADAUSDT", start_ts=s_ts, end_ts=e_ts)
            segments.append(seg_df)
            cur_start = cur_end + timedelta(days=1)
            time.sleep(0.2)  # polite pacing
        df = pd.concat(segments)
        df = df[~df.index.duplicated(keep='last')].sort_index()
        log.info("Combined Binance rows: %s", len(df))
        return df

def fetch_onchain_metrics() -> Dict[str, float]:
    """Attempt to fetch a few lightweight on-chain metrics from Blockfrost.
    If BLOCKFROST_API_KEY not set, return simulated values.
    """
    if not BLOCKFROST_API_KEY:
        log.warning("No Blockfrost API key found. Returning simulated on-chain metrics.")
        # deterministic simulation so runs are reproducible
        return {
            'sim_tx_count_24h': 10000.0,
            'sim_active_addresses_24h': 12000.0,
            'sim_total_stake': 1.8e9
        }

    headers = {"project_id": BLOCKFROST_API_KEY}
    try:
        # try metrics endpoint first (some projects expose)
        r = requests.get(f"{BLOCKFROST_BASE}/metrics", headers=headers, timeout=10)
        if r.status_code == 200:
            m = r.json()
            return {
                'tx_count_24h': float(m.get('tx_count_24h', 0)),
                'active_addresses_24h': float(m.get('active_addresses_24h', 0)),
                'total_stake': float(m.get('total_stake', 0))
            }
        else:
            # fallback: latest block
            r2 = requests.get(f"{BLOCKFROST_BASE}/blocks/latest", headers=headers, timeout=10)
            if r2.status_code == 200:
                b = r2.json()
                return {
                    'block_slot': float(b.get('slot', 0)),
                    'block_height': float(b.get('height', 0)),
                    'block_tx_count': float(b.get('tx_count', 0) or 0)
                }
            else:
                log.warning("Blockfrost requests returned non-200 codes: %s, %s", r.status_code, r2.status_code)
                return fetch_onchain_metrics_simulated()
    except Exception as e:
        log.exception("Error contacting Blockfrost: %s", e)
        return fetch_onchain_metrics_simulated()

def fetch_onchain_metrics_simulated():
    return {
        'sim_tx_count_24h': 10000.0,
        'sim_active_addresses_24h': 12000.0,
        'sim_total_stake': 1.8e9
    }

# --- Sentiment embedding ---
class SentimentEmbedder:
    def __init__(self):
        if HAS_TRANSFORMERS:
            log.info("Using HuggingFace transformers for sentiment embedding (SST-2 style)")
            try:
                self.pipe = pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english')
            except Exception as e:
                log.warning("Transformers pipeline failed to initialize - falling back to VADER: %s", e)
                self.pipe = None
                self.vader = SentimentIntensityAnalyzer()
        else:
            log.info("Transformers not available - using VADER sentiment")
            self.pipe = None
            self.vader = SentimentIntensityAnalyzer()

    def embed_text(self, texts):
        """Return a numeric sentiment score per text in [-1, 1] (negative..positive)"""
        if self.pipe:
            results = self.pipe(texts)
            scores = []
            for r in results:
                label = r['label']
                score = r['score']
                val = score if label.lower().startswith('pos') else -score
                scores.append([val])
            return np.array(scores, dtype=float)
        else:
            scores = [ [self.vader.polarity_scores(t)['compound']] for t in texts ]
            return np.array(scores, dtype=float)

# --- Feature engineering and dataset preparation ---

def build_feature_matrix(ohlc: pd.DataFrame, onchain_metrics: Dict[str,float]) -> pd.DataFrame:
    df = ohlc.copy()
    # basic features
    df['Return'] = df['Close'].pct_change().fillna(0)
    df['Volatility'] = (df['High'] - df['Low']) / df['Open'].replace(0, np.nan)
    df['Volatility'].fillna(0, inplace=True)
    df['Momentum'] = df['Return'].rolling(window=5).mean().fillna(0)

    # append on-chain metrics as constant columns across timeline
    for k, v in onchain_metrics.items():
        df[k] = float(v)

    df = df.dropna()
    return df

def prepare_sequences(data_df: pd.DataFrame, series_len: int = SERIES_LEN, horizon: int = FORECAST_HORIZON) -> Tuple[np.ndarray, np.ndarray, pd.DatetimeIndex]:
    arr = data_df.values
    X, y = [], []
    dates = []
    # find return index
    try:
        return_idx = list(data_df.columns).index('Return')
    except ValueError:
        raise RuntimeError("Return column not present in data_df")
    for i in range(len(arr) - series_len - horizon + 1):
        X.append(arr[i:i+series_len])
        y.append(arr[i+series_len:i+series_len+horizon, return_idx])
        dates.append(data_df.index[i+series_len+horizon-1])
    X = np.array(X)
    y = np.array(y)
    return X, y, np.array(dates)

# --- Transformer model for time series regression ---

def build_transformer_model(input_len: int, n_features: int, horizon: int, d_model: int = 64, n_heads: int = 4, ff_dim: int = 128, dropout: float = 0.1) -> Model:
    seq_input = layers.Input(shape=(input_len, n_features), name='seq_input')
    x = layers.Dense(d_model)(seq_input)

    # positional encoding (learnable)
    pos_emb = layers.Embedding(input_dim=input_len, output_dim=d_model)
    positions = tf.range(start=0, limit=input_len, delta=1)
    pos_encoding = pos_emb(positions)
    x = x + pos_encoding

    for _ in range(2):
        attn_output = layers.MultiHeadAttention(num_heads=n_heads, key_dim=max(1, d_model//n_heads))(x, x)
        attn_output = layers.Dropout(dropout)(attn_output)
        out1 = layers.LayerNormalization(epsilon=1e-6)(x + attn_output)

        ff = layers.Dense(ff_dim, activation='relu')(out1)
        ff = layers.Dense(d_model)(ff)
        ff = layers.Dropout(dropout)(ff)
        x = layers.LayerNormalization(epsilon=1e-6)(out1 + ff)

    x = layers.GlobalAveragePooling1D()(x)
    x = layers.Dense(64, activation='relu')(x)
    out = layers.Dense(horizon, activation='linear', name='forecast')(x)

    model = Model(inputs=seq_input, outputs=out)
    model.compile(optimizer='adam', loss='mse', metrics=[tf.keras.metrics.MeanAbsoluteError()])
    return model

# --- Training and evaluation ---

def train_and_evaluate(X, y, epochs=10):
    n = len(X)
    if n < 10:
        raise RuntimeError("Not enough samples to train. Need more historical data or reduce SERIES_LEN.")
    train_end = int(0.7 * n)
    val_end = int(0.85 * n)

    X_train, y_train = X[:train_end], y[:train_end]
    X_val, y_val = X[train_end:val_end], y[train_end:val_end]
    X_test, y_test = X[val_end:], y[val_end:]

    model = build_transformer_model(X.shape[1], X.shape[2], y.shape[1])
    es = EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True)
    model.fit(X_train, y_train, validation_data=(X_val, y_val), epochs=epochs, batch_size=BATCH_SIZE, callbacks=[es], verbose=2)

    preds = model.predict(X_test)
    mae = np.mean(np.abs(preds - y_test))
    rmse = math.sqrt(np.mean((preds - y_test)**2))

    log.info(f"Test MAE: {mae:.6f}   RMSE: {rmse:.6f}")
    return model, (mae, rmse), (X_test, y_test, preds)

# --- Real-time websocket handler ---

async def realtime_listener_and_predict(model: Model, feature_df: pd.DataFrame, embedder: SentimentEmbedder):
    log.info("Starting realtime websocket listener to Binance for %s...", BINANCE_WS_SYMBOL)
    async with websockets.connect(BINANCE_WS_URL) as ws:
        log.info("Binance websocket connected")
        while True:
            try:
                msg = await ws.recv()
                data = json.loads(msg)
                # aggTrade payload has p = price, q = qty, T = trade time
                price = float(data.get('p', 0))
                qty = float(data.get('q', 0))
                last = feature_df.iloc[-1].copy()
                last['Open'] = last['Close']
                last['High'] = max(last['High'], price)
                last['Low'] = min(last['Low'], price)
                last['Close'] = price
                last['Return'] = (last['Close'] - last['Open']) / (last['Open'] if last['Open']!=0 else 1)
                last['Volatility'] = (last['High'] - last['Low']) / (last['Open'] if last['Open']!=0 else 1)
                seq = np.vstack([feature_df.values[-(SERIES_LEN-1):], last.values]) if len(feature_df) >= SERIES_LEN else np.vstack([feature_df.values, np.tile(last.values, (SERIES_LEN - len(feature_df), 1))])
                seq = seq[-SERIES_LEN:]
                seq = seq[np.newaxis, ...]
                pred = model.predict(seq)
                mean_pred = pred[0]
                trend = 'Bullish 🚀' if mean_pred.mean() > 0 else 'Bearish 🔻'
                log.info("Realtime prediction (7-day mean return): %.6f  Trend: %s", mean_pred.mean(), trend)
            except Exception as e:
                log.exception("Realtime listener error: %s", e)
                await asyncio.sleep(1)

# --- Main CLI-style orchestration ---

# -----------------------
# Periodic predictor + CLI
# -----------------------

async def periodic_update_and_predict(model: Model, feature_df: pd.DataFrame, embedder: SentimentEmbedder,
                                      interval_minutes: int = 10, lookback_days: int = 180):
    """
    Periodically (every interval_minutes) refresh the latest OHLC (via Binance/CoinGecko fallback),
    rebuild features, construct the latest sequence, and produce a prediction.

    - model: trained Keras model
    - feature_df: initial features dataframe (will be updated in-place reference)
    - embedder: sentiment embedder (not used here but kept for extension)
    - interval_minutes: frequency of updates
    - lookback_days: how many days to fetch for rebuilding context if needed
    """
    log.info("Starting periodic updater: every %d minutes", interval_minutes)
    # convert to seconds
    interval = interval_minutes * 60

    while True:
        try:
            # Option A: fetch a small recent window from Binance to refresh last rows (fast)
            # We'll fetch last `lookback_days` to be safe, but you can reduce to 7-30 days.
            try:
                ohlc_recent = fetch_coin_gecko_ohlc(days=min(lookback_days, 365))
            except Exception as e:
                log.warning("Periodic fetch_coin_gecko_ohlc failed: %s. Falling back to Binance.", e)
                # fall back to Binance daily klines for `lookback_days`
                end_dt = datetime.utcnow().date()
                start_dt = end_dt - timedelta(days=lookback_days - 1)
                start_ts = int(datetime.combine(start_dt, datetime.min.time()).timestamp())
                end_ts = int(datetime.combine(end_dt, datetime.min.time()).timestamp())
                ohlc_recent = fetch_binance_klines_daily(symbol="ADAUSDT", start_ts=start_ts, end_ts=end_ts)

            # Build features based on latest on-chain metrics (fetch_onchain_metrics uses Blockfrost or simulated)
            onchain_metrics = fetch_onchain_metrics()
            new_features = build_feature_matrix(ohlc_recent, onchain_metrics)

            # Replace the content of feature_df with new_features while keeping same object reference
            feature_df.drop(feature_df.index, inplace=True)
            for col in new_features.columns:
                feature_df[col] = new_features[col]
            # Now feature_df contains the up-to-date features

            # Prepare the latest sequence for prediction
            # Ensure we have at least SERIES_LEN rows
            if len(feature_df) < SERIES_LEN:
                log.warning("Not enough rows for SERIES_LEN (%d). Have %d rows. Skipping this update.",
                            SERIES_LEN, len(feature_df))
            else:
                seq = feature_df.values[-SERIES_LEN:]
                seq = seq[np.newaxis, ...]  # shape (1, SERIES_LEN, n_features)
                pred = model.predict(seq, verbose=0)
                mean_pred = pred[0]
                # convert to aggregate metrics
                mean7 = float(np.mean(mean_pred))
                std7 = float(np.std(mean_pred))
                trend = "Bullish 🚀" if mean7 > 0 else "Bearish 🔻"
                log.info("Periodic prediction (every %d min) -> mean7: %.6f std7: %.6f Trend: %s",
                         interval_minutes, mean7, std7, trend)

            # sleep until next interval
            await asyncio.sleep(interval)

        except asyncio.CancelledError:
            log.info("Periodic updater cancelled.")
            break
        except Exception as e:
            log.exception("Error in periodic update loop: %s", e)
            # wait a short while before retrying to avoid tight error loop
            await asyncio.sleep(10)

if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--days', type=int, default=365)             # safe default (CoinGecko <=365)
    parser.add_argument('--epochs', type=int, default=10)
    parser.add_argument('--no-realtime', action='store_true')
    parser.add_argument('--interval-minutes', type=int, default=10, help='How often to refresh/predict (minutes)')
    parser.add_argument('--lookback-days', type=int, default=180, help='How many days to fetch when refreshing features')
    args = parser.parse_args()

    # 1) Fetch historical OHLC (CoinGecko with Binance fallback)
    ohlc = fetch_coin_gecko_ohlc(days=args.days)

    # 2) On-chain metrics (or simulated)
    onchain = fetch_onchain_metrics()
    log.info("On-chain metrics incorporated: %s", onchain)

    # 3) Build features
    features_df = build_feature_matrix(ohlc, onchain)
    log.info("Feature matrix shape: %s", features_df.shape)

    # 4) Sentiment embedder (demo)
    embedder = SentimentEmbedder()
    sample_texts = ["Cardano looks promising", "Cardano faces selling pressure"]
    s_emb = embedder.embed_text(sample_texts)
    log.info("Sample sentiment vector (demo): %s", s_emb.tolist())

    # 5) Prepare sequences and train
    X, y, dates = prepare_sequences(features_df)
    log.info("Prepared sequences: X=%s y=%s", X.shape, y.shape)

    model, (mae, rmse), test_data = train_and_evaluate(X, y, epochs=args.epochs)

    # 6) Kick off periodic updater (and optionally realtime websocket)
    # Use asyncio to run websocket listener and periodic updater concurrently
    interval = args.interval_minutes
    lookback_days = args.lookback_days

    if args.no_realtime:
        # Run only periodic updater on the main thread/event loop
        try:
            asyncio.run(periodic_update_and_predict(model, features_df, embedder,
                                                    interval_minutes=interval, lookback_days=lookback_days))
        except KeyboardInterrupt:
            log.info("Stopped by user (KeyboardInterrupt)")
    else:
        # run both websocket listener and periodic updater concurrently
        async def run_both():
            tasks = []
            # websocket listener
            tasks.append(asyncio.create_task(realtime_listener_and_predict(model, features_df, embedder)))
            # periodic updater
            tasks.append(asyncio.create_task(periodic_update_and_predict(model, features_df, embedder,
                                                                          interval_minutes=interval, lookback_days=lookback_days)))
            await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)

        try:
            asyncio.run(run_both())
        except KeyboardInterrupt:
            log.info("Stopped by user (KeyboardInterrupt)")
