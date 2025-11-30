"use client"

import { mockOnChainLogs } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle2, ExternalLink, Copy, FileCode } from "lucide-react"
import { motion } from "framer-motion"
import { useApp } from "@/lib/store"

export function OnChainLogsPage() {
  const { addNotification } = useApp()

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash)
    addNotification({
      type: "info",
      title: "Copied!",
      message: "Transaction hash copied to clipboard",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">On-Chain Verification Logs</h1>
        <p className="text-muted-foreground">All blockchain transactions and verifications</p>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCode className="h-5 w-5 text-primary" />
            Transaction Logs
          </CardTitle>
          <CardDescription>Verified actions on Cardano blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Tx Hash</TableHead>
                  <TableHead>Block</TableHead>
                  <TableHead>Slot</TableHead>
                  <TableHead>Action Type</TableHead>
                  <TableHead>Smart Contract</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockOnChainLogs.map((log, i) => (
                  <motion.tr
                    key={log.txHash}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-muted/30"
                  >
                    <TableCell className="font-mono text-sm">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[120px]">{log.txHash}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyHash(log.txHash)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">{log.blockNumber.toLocaleString()}</TableCell>
                    <TableCell className="font-mono">{log.slot.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{log.actionType}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-secondary/20 text-secondary border-secondary">{log.contract}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-accent/20 text-accent border-accent">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
