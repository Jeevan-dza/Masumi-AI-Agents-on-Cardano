"use client"

import { motion } from "framer-motion"
import { Hexagon } from "lucide-react"

export function BlockchainAnimation() {
  const blocks = Array.from({ length: 5 })

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {blocks.map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.3, scale: 0.8 }}
          animate={{
            opacity: [0.3, 1, 0.3],
            scale: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 1.5,
            delay: i * 0.2,
            repeat: Number.POSITIVE_INFINITY,
          }}
          className="relative"
        >
          <Hexagon className="h-8 w-8 text-primary" fill="currentColor" fillOpacity={0.2} />
          {i < blocks.length - 1 && (
            <motion.div
              className="absolute top-1/2 -right-2 w-2 h-0.5 bg-primary"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: [0, 1, 0] }}
              transition={{
                duration: 1.5,
                delay: i * 0.2 + 0.3,
                repeat: Number.POSITIVE_INFINITY,
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  )
}
