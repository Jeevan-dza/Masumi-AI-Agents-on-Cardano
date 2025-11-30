"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Lock,
  Wallet,
  Coins,
  Vote,
  Brain,
  Shield,
  ArrowRight,
  Zap,
  FileCode,
  Database,
} from "lucide-react";
import { motion } from "framer-motion";

export function SecurityPage() {
  const [permissions, setPermissions] = useState({
    walletAccess: true,
    spendingLimits: true,
    daoAuthority: false,
    memoryAccess: true,
  });
  const [dailySpend, setDailySpend] = useState([100]);
  const [executionFrequency, setExecutionFrequency] = useState([10]);

  return (
    <div className="space-y-6" data-demo-section="security">
      <div>
        <h1 className="text-2xl font-bold">Security Module</h1>
        <p className="text-muted-foreground">
          Manage permissions and action limits
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Permission Control
            </CardTitle>
            <CardDescription>
              Control what your AI agent can access
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Wallet className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Wallet Access</p>
                  <p className="text-xs text-muted-foreground">
                    Read wallet balances and history
                  </p>
                </div>
              </div>
              <Switch
                checked={permissions.walletAccess}
                onCheckedChange={(checked) =>
                  setPermissions({ ...permissions, walletAccess: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Coins className="h-5 w-5 text-chart-4" />
                <div>
                  <p className="font-medium">Spending Limits</p>
                  <p className="text-xs text-muted-foreground">
                    Enable transaction limits
                  </p>
                </div>
              </div>
              <Switch
                checked={permissions.spendingLimits}
                onCheckedChange={(checked) =>
                  setPermissions({ ...permissions, spendingLimits: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Vote className="h-5 w-5 text-secondary" />
                <div>
                  <p className="font-medium">DAO Authority</p>
                  <p className="text-xs text-muted-foreground">
                    Allow autonomous voting
                  </p>
                </div>
              </div>
              <Switch
                checked={permissions.daoAuthority}
                onCheckedChange={(checked) =>
                  setPermissions({ ...permissions, daoAuthority: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Brain className="h-5 w-5 text-accent" />
                <div>
                  <p className="font-medium">Memory Access</p>
                  <p className="text-xs text-muted-foreground">
                    Read and write agent memory
                  </p>
                </div>
              </div>
              <Switch
                checked={permissions.memoryAccess}
                onCheckedChange={(checked) =>
                  setPermissions({ ...permissions, memoryAccess: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Action Limits
            </CardTitle>
            <CardDescription>Set boundaries for agent actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Daily ADA Spend Limit</Label>
                <span className="text-sm font-medium">{dailySpend[0]} ADA</span>
              </div>
              <Slider
                value={dailySpend}
                onValueChange={setDailySpend}
                max={500}
                step={10}
                disabled={!permissions.spendingLimits}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Execution Frequency (per hour)</Label>
                <span className="text-sm font-medium">
                  {executionFrequency[0]} actions
                </span>
              </div>
              <Slider
                value={executionFrequency}
                onValueChange={setExecutionFrequency}
                max={50}
                step={1}
              />
            </div>

            <div className="pt-4 border-t border-border space-y-2">
              <p className="text-sm font-medium">Current Limits</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 rounded bg-muted/50">
                  <p className="text-muted-foreground">Daily Spent</p>
                  <p className="font-medium">24.5 / {dailySpend[0]} ADA</p>
                </div>
                <div className="p-2 rounded bg-muted/50">
                  <p className="text-muted-foreground">Actions Today</p>
                  <p className="font-medium">47 actions</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Architecture Transparency
          </CardTitle>
          <CardDescription>
            How your data flows through the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-center gap-4 py-8">
            {[
              {
                icon: Brain,
                label: "User",
                color: "bg-primary/20 text-primary",
              },
              {
                icon: Zap,
                label: "Masumi AI",
                color: "bg-secondary/20 text-secondary",
              },
              {
                icon: Shield,
                label: "ZK Layer",
                color: "bg-accent/20 text-accent",
              },
              {
                icon: FileCode,
                label: "Plutus",
                color: "bg-chart-4/20 text-chart-4",
              },
              {
                icon: Database,
                label: "Cardano",
                color: "bg-primary/20 text-primary",
              },
            ].map((step, i, arr) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-xl ${step.color} flex items-center justify-center mx-auto mb-2`}
                  >
                    <step.icon className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-medium">{step.label}</p>
                </div>
                {i < arr.length - 1 && (
                  <ArrowRight className="h-6 w-6 text-muted-foreground hidden sm:block" />
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
