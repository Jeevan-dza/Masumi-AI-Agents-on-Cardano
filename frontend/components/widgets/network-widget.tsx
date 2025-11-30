"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockNetworkStats } from "@/lib/mock-data"
import { Activity, TrendingUp, Zap, Heart, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

export function NetworkWidget() {
  const [stats, setStats] = useState(mockNetworkStats)
  const [syncing, setSyncing] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        blockHeight: prev.blockHeight + Math.floor(Math.random() * 3),
        slot: prev.slot + Math.floor(Math.random() * 30),
        tps: 200 + Math.floor(Math.random() * 100),
        networkHealth: 99 + Math.random(),
      }))
    }, 3000)

    setTimeout(() => setSyncing(false), 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Cardano Network
          {syncing && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            >
              <Loader2 className="h-3 w-3 text-primary" />
            </motion.div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Zap className="h-3 w-3" /> Block Height
            </p>
            <p className="text-sm font-mono font-medium">{stats.blockHeight.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> ADA Price
            </p>
            <p className="text-sm font-mono font-medium">${stats.adaPrice.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">TPS</p>
            <p className="text-sm font-mono font-medium">{stats.tps}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Heart className="h-3 w-3" /> Health
            </p>
            <p className="text-sm font-mono font-medium text-accent">{stats.networkHealth.toFixed(1)}%</p>
          </div>
        </div>
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Epoch {stats.epoch}</span>
            <span className="text-muted-foreground">Slot {stats.slot.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
