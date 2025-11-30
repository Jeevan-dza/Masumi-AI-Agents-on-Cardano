"use client"

import { motion } from "framer-motion"
import { Shield, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ZkProofBadgeProps {
  verified?: boolean
  hash?: string
  showHash?: boolean
}

export function ZkProofBadge({ verified = true, hash, showHash = false }: ZkProofBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center gap-2"
    >
      <Badge
        variant="outline"
        className={`${
          verified ? "border-secondary text-secondary bg-secondary/10" : "border-muted-foreground text-muted-foreground"
        }`}
      >
        <Shield className="h-3 w-3 mr-1" />
        ZK Proof
        {verified && <CheckCircle2 className="h-3 w-3 ml-1" />}
      </Badge>
      {showHash && hash && (
        <code className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded truncate max-w-[120px]">
          {hash}
        </code>
      )}
    </motion.div>
  )
}
