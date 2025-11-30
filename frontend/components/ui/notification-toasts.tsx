"use client"

import { useApp } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, AlertTriangle, Info, XCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export function NotificationToasts() {
  const { notifications, removeNotification } = useApp()

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-accent" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-chart-4" />
      case "error":
        return <XCircle className="h-5 w-5 text-destructive" />
      default:
        return <Info className="h-5 w-5 text-primary" />
    }
  }

  const getBorderColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-l-accent"
      case "warning":
        return "border-l-chart-4"
      case "error":
        return "border-l-destructive"
      default:
        return "border-l-primary"
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      <AnimatePresence mode="popLayout">
        {notifications.slice(0, 3).map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className={`bg-card border border-border rounded-lg shadow-lg p-4 flex items-start gap-3 border-l-4 ${getBorderColor(notification.type)}`}
          >
            {getIcon(notification.type)}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{notification.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{notification.message}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeNotification(notification.id)}>
              <X className="h-3 w-3" />
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
