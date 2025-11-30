"use client"

import { motion } from "framer-motion"
import { CheckCircle2, Shield, Link2, Loader2 } from "lucide-react"

interface AnimatedVerificationProps {
  status: "pending" | "verifying" | "zk-proof" | "confirmed"
  txHash?: string
}

export function AnimatedVerification({ status, txHash }: AnimatedVerificationProps) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
      <div className="relative">
        {status === "pending" && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            className="w-10 h-10 rounded-full border-2 border-muted-foreground border-t-primary"
          />
        )}
        {status === "verifying" && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
            className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"
          >
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </motion.div>
        )}
        {status === "zk-proof" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center glow-secondary"
          >
            <Shield className="h-5 w-5 text-secondary" />
          </motion.div>
        )}
        {status === "confirmed" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 10 }}
            className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center glow-accent"
          >
            <CheckCircle2 className="h-5 w-5 text-accent" />
          </motion.div>
        )}
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm">
          {status === "pending" && "Waiting for confirmation..."}
          {status === "verifying" && "Verifying on Cardano..."}
          {status === "zk-proof" && "ZK Proof Generated"}
          {status === "confirmed" && "On-Chain Confirmed"}
        </p>
        {txHash && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <Link2 className="h-3 w-3" />
            <code className="truncate max-w-[200px]">{txHash}</code>
          </div>
        )}
      </div>
    </div>
  )
}
