"use client"

import { mockMemoryItems } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Lock, Clock, Copy, ExternalLink, Shield } from "lucide-react"
import { motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import { useApp } from "@/lib/store"

export function MemoryPage() {
  const { addNotification } = useApp()

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    addNotification({
      type: "info",
      title: "Copied!",
      message: "IPFS CID copied to clipboard",
    })
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Finance":
        return "border-primary text-primary"
      case "DAO":
        return "border-secondary text-secondary"
      case "Personal":
        return "border-accent text-accent"
      default:
        return "border-muted-foreground text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Agent Memory Explorer</h1>
        <p className="text-muted-foreground">Encrypted memory storage with IPFS backing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockMemoryItems.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass glass-hover h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className={getCategoryColor(item.category)}>
                    {item.category}
                  </Badge>
                  {item.encrypted && (
                    <Badge className="bg-accent/20 text-accent border-accent">
                      <Lock className="h-3 w-3 mr-1" />
                      Encrypted
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">IPFS CID</p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">{item.ipfsCid}</code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyToClipboard(item.ipfsCid)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Owner DID</p>
                  <code className="text-xs bg-muted px-2 py-1 rounded block truncate">{item.ownerDid}</code>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                  </div>
                  <Button variant="ghost" size="sm" className="h-6">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-secondary" />
            Encrypted Memory Storage
          </CardTitle>
          <CardDescription>Your agent memories are encrypted end-to-end</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted/50 text-center">
              <p className="text-3xl font-bold text-primary">312</p>
              <p className="text-sm text-muted-foreground">Total Memories</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 text-center">
              <p className="text-3xl font-bold text-accent">100%</p>
              <p className="text-sm text-muted-foreground">Encrypted</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 text-center">
              <p className="text-3xl font-bold text-secondary">IPFS</p>
              <p className="text-sm text-muted-foreground">Storage Backend</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
