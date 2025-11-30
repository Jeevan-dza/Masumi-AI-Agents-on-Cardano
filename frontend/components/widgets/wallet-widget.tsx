"use client";

import { useState, useEffect, useCallback } from "react";
import { useApp } from "@/lib/store";
import { mockUser, mockWalletTokens } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Wallet, Copy, Link2, ChevronDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

function shorten(addr: string) {
  if (!addr) return "-";
  return `${addr.slice(0, 6)}...${addr.slice(-6)}`;
}

export default function WalletWidget() {
  const { user, setUser, addNotification } = useApp();
  const [connected, setConnected] = useState<boolean>(!!user);

  useEffect(() => {
    setConnected(!!user);
  }, [user]);

  const handleConnect = useCallback(() => {
    // For demo we inject the mock user
    setUser(mockUser);
    addNotification({
      type: "success",
      title: "Wallet Connected",
      message: "Mock wallet connected",
    });
  }, [setUser, addNotification]);

  const handleDisconnect = useCallback(() => {
    setUser(null);
    addNotification({
      type: "info",
      title: "Wallet Disconnected",
      message: "Mock wallet disconnected",
    });
  }, [setUser, addNotification]);

  const handleCopy = useCallback(() => {
    if (!user) return;
    navigator.clipboard.writeText(user.walletAddress);
    addNotification({
      type: "success",
      title: "Copied",
      message: "Address copied to clipboard",
    });
  }, [user, addNotification]);

  const totalValue = (mockWalletTokens || []).reduce(
    (s, t) => s + (t.valueUSD || 0),
    0
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="h-4 w-4 text-primary" />
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="wallet-panel">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Wallet</p>
            <p className="text-xs text-muted-foreground">
              {connected ? "Connected" : "Not connected"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground mr-2">Network</span>
            <Badge className="network-badge">
              {user?.network === "mainnet" ? "Mainnet" : "Testnet"}
            </Badge>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Address</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">
                {user ? shorten(user.walletAddress) : "—"}
              </span>
              {user && (
                <button
                  onClick={handleCopy}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total Value</p>
            <p className="balance-amount">${totalValue.toFixed(2)}</p>
          </div>
        </div>

        <div className="mt-3">
          <p className="text-xs text-muted-foreground">Tokens</p>
          <div className="mt-2 flex flex-col gap-2">
            {mockWalletTokens.map((t) => (
              <div key={t.symbol} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-8 w-8 rounded-md"
                    style={{ background: t.color }}
                  />
                  <div>
                    <div className="text-sm font-medium">{t.symbol}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.name}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{t.balance}</div>
                  <div className="text-xs text-muted-foreground">
                    ${(t.valueUSD || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          {!connected ? (
            <Button onClick={handleConnect} className="w-full" size="sm">
              Connect Wallet
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() =>
                  addNotification({
                    type: "info",
                    title: "Viewing",
                    message: "Opening explorer...",
                  })
                }
                className="flex-1"
              >
                <Link2 className="mr-2 h-4 w-4" />
                Explorer
              </Button>
              <Button
                variant="secondary"
                onClick={handleDisconnect}
                className=""
              >
                Disconnect
              </Button>
            </>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
