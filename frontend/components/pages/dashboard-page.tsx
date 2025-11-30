"use client";

import { useApp } from "@/lib/store";
import { mockActivityFeed } from "@/lib/mock-data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bot,
  Activity,
  CheckCircle2,
  Clock,
  Link2,
  Shield,
  Copy,
  ExternalLink,
  Zap,
  Brain,
  Vote,
} from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { PersonalizationPanel } from "@/components/widgets/personalization-panel";
import { TransactionSimulator } from "@/components/widgets/transaction-simulator";
import { DemoModeOverlay } from "@/components/widgets/demo-mode-overlay";

export function DashboardPage() {
  const { user, agent, addNotification } = useApp();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addNotification({
      type: "success",
      title: "Copied!",
      message: `${label} copied to clipboard`,
    });
  };

  const stats = [
    {
      label: "Tasks Completed",
      value: "147",
      icon: Zap,
      color: "text-primary",
    },
    {
      label: "ZK Proofs Generated",
      value: "89",
      icon: Shield,
      color: "text-secondary",
    },
    { label: "DAO Votes Cast", value: "23", icon: Vote, color: "text-accent" },
    { label: "Memory Items", value: "312", icon: Brain, color: "text-chart-4" },
  ];

  return (
    <div className="space-y-6" data-demo-section="dashboard">
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div>
          <motion.h1
            className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Dashboard
          </motion.h1>
          <motion.p
            className="text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            Welcome back to Masumi AI
          </motion.p>
        </div>
        <div>
          <DemoModeOverlay />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            whileHover={{ scale: 1.05, y: -5 }}
          >
            <Card className="bg-card/80 backdrop-blur-sm border-border/50 hover:bg-card/90 transition-all duration-300 animate-glow-pulse cursor-pointer shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <TransactionSimulator />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-card/80 backdrop-blur-sm border-border/50 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              Agent Status
            </CardTitle>
            <CardDescription>Your AI agent configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {agent && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Agent Name
                  </span>
                  <span className="font-medium">{agent.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Personality
                  </span>
                  <Badge variant="secondary">{agent.personality}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className="bg-accent text-accent-foreground capitalize">
                    {agent.status}
                  </Badge>
                </div>
                <div className="pt-4 border-t border-border space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Linked DID
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                        {agent.linkedDid}
                      </code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(agent.linkedDid, "DID")}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Last On-Chain Sync
                    </span>
                    <span>
                      {formatDistanceToNow(new Date(agent.lastSync), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-sm border-border/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Live Agent Activity
            </CardTitle>
            <CardDescription>Recent on-chain actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockActivityFeed.map((activity, i) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.status === "confirmed"
                          ? "bg-accent"
                          : "bg-chart-4"
                      }`}
                    />
                    <div>
                      <p className="font-medium text-sm">{activity.action}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {activity.zkProof && (
                          <Badge
                            variant="outline"
                            className="text-xs border-secondary text-secondary"
                          >
                            <Shield className="h-3 w-3 mr-1" />
                            ZK Proof
                          </Badge>
                        )}
                        {activity.txHash && (
                          <Badge
                            variant="outline"
                            className="text-xs border-accent text-accent"
                          >
                            <Link2 className="h-3 w-3 mr-1" />
                            On-Chain
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(activity.timestamp), {
                        addSuffix: true,
                      })}
                    </div>
                    {activity.txHash && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 mt-1 text-xs"
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        View Tx
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {user && (
          <Card className="bg-card/80 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                Identity Verification
              </CardTitle>
              <CardDescription>
                Your decentralized identity on Cardano
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    DID Address
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-3 py-2 rounded flex-1 truncate font-mono">
                      {user.did}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(user.did, "DID")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Wallet Address
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-3 py-2 rounded flex-1 truncate font-mono">
                      {user.walletAddress}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        copyToClipboard(user.walletAddress, "Wallet")
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-center p-4 rounded-lg bg-accent/10 border border-accent/20">
                  <CheckCircle2 className="h-8 w-8 text-accent mr-3" />
                  <div>
                    <p className="font-semibold text-accent">
                      Identity Verified
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Powered by Atala PRISM
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <PersonalizationPanel />
      </div>
    </div>
  );
}
