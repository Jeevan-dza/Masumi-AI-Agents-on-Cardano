"use client"

import { mockDaos } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Vote, Wallet, FileText, Bell, CheckCircle2, AlertCircle, Settings } from "lucide-react"
import { motion } from "framer-motion"
import { useState } from "react"

export function DaoPage() {
  const [daos, setDaos] = useState(mockDaos)

  const toggleAutoVote = (daoId: string) => {
    setDaos(daos.map((dao) => (dao.id === daoId ? { ...dao, autoVote: !dao.autoVote } : dao)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">DAO Automation</h1>
        <p className="text-muted-foreground">Manage your DAO connections and auto-voting rules</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Vote className="h-5 w-5 text-primary" />
              Connected DAOs
            </CardTitle>
            <CardDescription>Your linked decentralized organizations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {daos.map((dao, i) => (
              <motion.div
                key={dao.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-lg bg-muted/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <Vote className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{dao.name}</p>
                      <p className="text-sm text-muted-foreground">{dao.proposals} active proposals</p>
                    </div>
                  </div>
                  {dao.connected ? (
                    <Badge className="bg-accent/20 text-accent border-accent">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Connected
                    </Badge>
                  ) : (
                    <Button size="sm" variant="outline">
                      Connect
                    </Button>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{dao.treasury.toLocaleString()} ADA</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Auto-vote</span>
                    <Switch
                      checked={dao.autoVote}
                      onCheckedChange={() => toggleAutoVote(dao.id)}
                      disabled={!dao.connected}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Auto-Vote Rules
              </CardTitle>
              <CardDescription>Configure automated voting behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Vote on Treasury Proposals</p>
                  <p className="text-xs text-muted-foreground">Auto-approve under 1000 ADA</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="p-3 rounded-lg bg-muted/50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Vote on Governance Changes</p>
                  <p className="text-xs text-muted-foreground">Follow majority sentiment</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="p-3 rounded-lg bg-muted/50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Vote on Technical Upgrades</p>
                  <p className="text-xs text-muted-foreground">Manual review required</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-chart-4" />
                Active Proposal Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/20 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-chart-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Proposal #127: Treasury Allocation</p>
                  <p className="text-xs text-muted-foreground">Cardano DeFi Collective • Ends in 2 days</p>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 flex items-start gap-3">
                <FileText className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Proposal #89: Protocol Upgrade</p>
                  <p className="text-xs text-muted-foreground">NFT Builders Guild • Ends in 5 days</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
