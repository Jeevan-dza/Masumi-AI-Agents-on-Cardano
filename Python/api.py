"""
Furina FastAPI Backend - Cardano Chatbot & AI Assistant
Production-ready API with CORS, error handling, and consistent response format
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from chatbot_service import init_chatbot
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app with CORS
app = FastAPI(
    title="Furina API",
    description="Cardano chatbot and AI forecasting service",
    version="1.0.0"
)

# Add CORS middleware for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize chatbot with environment variables
blockfrost_key = os.environ.get("BLOCKFROST_API_KEY")
openai_key = os.environ.get("OPENAI_API_KEY")

bot = init_chatbot({
    "blockfrost_key": blockfrost_key,
    "use_blockfrost": bool(blockfrost_key),
    "use_coingecko": True,
    "openai_key": openai_key,
})
logger.info("Chatbot initialized successfully")


# Request/Response Models
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="User message")

class SourceData(BaseModel):
    type: str
    source: str
    snippet: str

class ChatResponse(BaseModel):
    content: str = Field(..., description="Assistant response content")
    intent: str = Field(..., description="Detected intent")
    sources: List[SourceData] = Field(default_factory=list, description="Source documents")
    chart_data: List[float] = Field(default_factory=list, description="Chart data for visualization")

# Routes
@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "service": "Furina API",
        "version": "1.0.0"
    }

@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    """
    Chat endpoint - sends user message to chatbot and returns response
    
    Returns standardized response format for Next.js frontend:
    - content: The assistant's text response
    - intent: Detected user intent (forecast, staking, onchain, chitchat, general)
    - sources: List of source documents with metadata
    - chart_data: Empty list (for future ML forecast visualization)
    """
    try:
        # Call chatbot service
        bot_response = bot.chat(req.message)
        
        # Extract data with fallbacks
        answer = bot_response.get("answer", "No response generated")
        intent = bot_response.get("intent", "general")
        sources = bot_response.get("sources", [])
        
        # Convert sources to proper format
        formatted_sources = []
        for src in sources:
            formatted_sources.append(SourceData(
                type=src.get("type", "unknown"),
                source=src.get("source", "unknown"),
                snippet=src.get("snippet", "")
            ))
        
        # Return standardized response
        return ChatResponse(
            content=answer,
            intent=intent,
            sources=formatted_sources,
            chart_data=[]
        )
        
    except Exception as e:
        logger.error("Chat error: %s", str(e), exc_info=True)
        return ChatResponse(
            content="An error occurred processing your message. Please try again.",
            intent="error",
            sources=[],
            chart_data=[]
        )

@app.get("/health")
async def health():
    """Detailed health check"""
    return {
        "status": "healthy",
        "blockfrost_configured": bool(blockfrost_key),
        "openai_configured": bool(openai_key),
        "coingecko_enabled": True
    }

# Event handlers
@app.on_event("startup")
async def startup_event():
    logger.info("Furina API starting up...")
    logger.info(f"Blockfrost configured: {bool(blockfrost_key)}")
    logger.info(f"OpenAI configured: {bool(openai_key)}")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Furina API shutting down...")
