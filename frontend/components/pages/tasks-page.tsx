"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import {
  Play,
  Wallet,
  FileCode,
  Vote,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Loader2,
  Clock,
  ExternalLink,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/lib/store"

type TaskStatus = "idle" | "pending" | "executing" | "zk-verified" | "on-chain-confirmed"

export function TasksPage() {
  const { addNotification } = useApp()
  const [taskInput, setTaskInput] = useState("")
  const [permissions, setPermissions] = useState({
    walletRead: true,
    smartContract: false,
    daoVoting: false,
    defiInteraction: false,
  })
  const [riskTolerance, setRiskTolerance] = useState([50])
  const [taskStatus, setTaskStatus] = useState<TaskStatus>("idle")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [proofHash, setProofHash] = useState<string | null>(null)

  const getRiskLevel = () => {
    const enabledCount = Object.values(permissions).filter(Boolean).length
    if (enabledCount <= 1) return { level: "Low", color: "text-accent" }
    if (enabledCount <= 2) return { level: "Medium", color: "text-chart-4" }
    return { level: "High", color: "text-destructive" }
  }

  const getEstimatedCost = () => {
    let cost = 0.1
    if (permissions.smartContract) cost += 0.5
    if (permissions.daoVoting) cost += 0.3
    if (permissions.defiInteraction) cost += 0.8
    return cost.toFixed(2)
  }

  const executeTask = async () => {
    if (!taskInput.trim()) return

    setTaskStatus("pending")
    await new Promise((r) => setTimeout(r, 1000))

    setTaskStatus("executing")
    await new Promise((r) => setTimeout(r, 1500))

    setTaskStatus("zk-verified")
    setProofHash(`zk_proof_${Math.random().toString(36).substr(2, 16)}`)
    await new Promise((r) => setTimeout(r, 1000))

    setTaskStatus("on-chain-confirmed")
    setTxHash(`tx_${Math.random().toString(36).substr(2, 20)}`)

    addNotification({
      type: "success",
      title: "Task Completed",
      message: "Task has been verified and confirmed on-chain",
    })
  }

  const resetTask = () => {
    setTaskStatus("idle")
    setTxHash(null)
    setProofHash(null)
    setTaskInput("")
  }

  const risk = getRiskLevel()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Task Execution</h1>
        <p className="text-muted-foreground">Create and execute AI-powered tasks on-chain</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Task Creator</CardTitle>
            <CardDescription>Configure your task permissions and parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="task">Task Description</Label>
              <Input
                id="task"
                placeholder="e.g., Analyze my portfolio and suggest optimizations"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                disabled={taskStatus !== "idle"}
              />
            </div>

            <div className="space-y-4">
              <Label>Permission Toggles</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Wallet Read</span>
                  </div>
                  <Switch
                    checked={permissions.walletRead}
                    onCheckedChange={(checked) => setPermissions({ ...permissions, walletRead: checked })}
                    disabled={taskStatus !== "idle"}
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Smart Contract</span>
                  </div>
                  <Switch
                    checked={permissions.smartContract}
                    onCheckedChange={(checked) => setPermissions({ ...permissions, smartContract: checked })}
                    disabled={taskStatus !== "idle"}
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <Vote className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">DAO Voting</span>
                  </div>
                  <Switch
                    checked={permissions.daoVoting}
                    onCheckedChange={(checked) => setPermissions({ ...permissions, daoVoting: checked })}
                    disabled={taskStatus !== "idle"}
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">DeFi Interaction</span>
                  </div>
                  <Switch
                    checked={permissions.defiInteraction}
                    onCheckedChange={(checked) => setPermissions({ ...permissions, defiInteraction: checked })}
                    disabled={taskStatus !== "idle"}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Risk Tolerance</Label>
                <span className="text-sm text-muted-foreground">{riskTolerance[0]}%</span>
              </div>
              <Slider
                value={riskTolerance}
                onValueChange={setRiskTolerance}
                max={100}
                step={1}
                disabled={taskStatus !== "idle"}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <AlertTriangle className={`h-4 w-4 ${risk.color}`} />
                <span className="text-sm">Risk Level</span>
              </div>
              <Badge className={risk.color}>{risk.level}</Badge>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10 border border-primary/20">
              <span className="text-sm font-medium">Estimated ADA Cost</span>
              <span className="text-lg font-bold text-primary">{getEstimatedCost()} ADA</span>
            </div>

            {taskStatus === "idle" ? (
              <Button className="w-full" onClick={executeTask} disabled={!taskInput.trim()}>
                <Play className="h-4 w-4 mr-2" />
                Execute Task
              </Button>
            ) : taskStatus === "on-chain-confirmed" ? (
              <Button className="w-full bg-transparent" onClick={resetTask} variant="outline">
                Create New Task
              </Button>
            ) : (
              <Button className="w-full" disabled>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Task Status Flow</CardTitle>
            <CardDescription>Track your task through the verification pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { id: "pending", label: "Pending", icon: Clock, desc: "Task queued for processing" },
                { id: "executing", label: "Executing", icon: Loader2, desc: "AI processing your request" },
                { id: "zk-verified", label: "ZK Verified", icon: Shield, desc: "Zero-knowledge proof generated" },
                {
                  id: "on-chain-confirmed",
                  label: "On-Chain Confirmed",
                  icon: CheckCircle2,
                  desc: "Transaction confirmed on Cardano",
                },
              ].map((step, i) => {
                const statusOrder = ["idle", "pending", "executing", "zk-verified", "on-chain-confirmed"]
                const currentIndex = statusOrder.indexOf(taskStatus)
                const stepIndex = statusOrder.indexOf(step.id)
                const isActive = taskStatus === step.id
                const isComplete = currentIndex > stepIndex

                return (
                  <motion.div
                    key={step.id}
                    initial={false}
                    animate={{
                      opacity: isComplete || isActive ? 1 : 0.5,
                      scale: isActive ? 1.02 : 1,
                    }}
                    className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                      isActive
                        ? "bg-primary/10 border-primary"
                        : isComplete
                          ? "bg-accent/10 border-accent"
                          : "bg-muted/30 border-border"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isComplete
                          ? "bg-accent text-accent-foreground"
                          : isActive
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isActive && step.id === "executing" ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <step.icon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{step.label}</p>
                      <p className="text-sm text-muted-foreground">{step.desc}</p>
                    </div>
                    {isComplete && <CheckCircle2 className="h-5 w-5 text-accent" />}
                  </motion.div>
                )
              })}
            </div>

            <AnimatePresence>
              {(txHash || proofHash) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 space-y-3"
                >
                  {proofHash && (
                    <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-secondary">ZK Proof Hash</span>
                        <Button variant="ghost" size="sm" className="h-6">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Verify
                        </Button>
                      </div>
                      <code className="text-xs block mt-1 truncate">{proofHash}</code>
                    </div>
                  )}
                  {txHash && (
                    <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-accent">Transaction Hash</span>
                        <Button variant="ghost" size="sm" className="h-6">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Explorer
                        </Button>
                      </div>
                      <code className="text-xs block mt-1 truncate">{txHash}</code>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
