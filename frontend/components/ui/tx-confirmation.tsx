"use client"

import { motion } from "framer-motion"
import { CheckCircle2, Link2, Copy, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/lib/store"

interface TxConfirmationProps {
  txHash: string
  blockNumber?: number
  slot?: number
}

export function TxConfirmation({ txHash, blockNumber, slot }: TxConfirmationProps) {
  const { addNotification } = useApp()

  const copyHash = () => {
    navigator.clipboard.writeText(txHash)
    addNotification({
      type: "info",
      title: "Copied!",
      message: "Transaction hash copied to clipboard",
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-lg bg-accent/10 border border-accent/20"
    >
      <div className="flex items-center gap-2 mb-3">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", damping: 10 }}>
          <CheckCircle2 className="h-5 w-5 text-accent" />
        </motion.div>
        <span className="font-medium text-accent">On-Chain Confirmed</span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-muted-foreground" />
          <code className="text-xs flex-1 truncate">{txHash}</code>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyHash}>
            <Copy className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6">
            <ExternalLink className="h-3 w-3" />
          </Button>
        </div>

        {(blockNumber || slot) && (
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {blockNumber && <span>Block: {blockNumber.toLocaleString()}</span>}
            {slot && <span>Slot: {slot.toLocaleString()}</span>}
          </div>
        )}
      </div>
    </motion.div>
  )
}
