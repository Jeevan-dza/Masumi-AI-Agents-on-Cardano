"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap, MessageSquare, Vote, Shield, Brain, TrendingUp } from "lucide-react"
import { motion } from "framer-motion"
import { useApp } from "@/lib/store"

const quickActions = [
  { id: "chat", label: "AI Chat", icon: MessageSquare, page: "chat" },
  { id: "task", label: "New Task", icon: Zap, page: "tasks" },
  { id: "dao", label: "DAO Vote", icon: Vote, page: "dao" },
  { id: "privacy", label: "ZK Mode", icon: Shield, page: "privacy" },
  { id: "memory", label: "Memory", icon: Brain, page: "memory" },
  { id: "defi", label: "DeFi", icon: TrendingUp, page: "tasks" },
]

export function QuickActions() {
  const { setCurrentPage } = useApp()

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2">
          {quickActions.map((action, i) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Button
                variant="outline"
                className="w-full h-auto flex-col gap-1 py-3 hover:bg-accent/50 transition-colors bg-transparent"
                onClick={() => setCurrentPage(action.page)}
              >
                <action.icon className="h-5 w-5" />
                <span className="text-xs">{action.label}</span>
              </Button>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
