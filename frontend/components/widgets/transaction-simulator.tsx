"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, Copy, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import {
  transactionActions,
  generateRandomHash,
  generateRandomFee,
} from "@/lib/mock-data";
import { useApp } from "@/lib/store";

interface SimulatedTx {
  id: string;
  hash: string;
  action: string;
  amount: number;
  fee: string;
  timestamp: string;
  status: "pending" | "confirmed" | "finalized";
}

export function TransactionSimulator() {
  const { addNotification } = useApp();
  const [selectedAction, setSelectedAction] = useState(transactionActions[0]);
  const [amount, setAmount] = useState("100");
  const [transactions, setTransactions] = useState<SimulatedTx[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);

  // Track scheduled timers so we can clear them on unmount
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      // clear any pending timers on unmount
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleSimulate = useCallback(() => {
    const newTx: SimulatedTx = {
      id: Math.random().toString(36).substr(2, 9),
      hash: generateRandomHash(),
      action: selectedAction,
      amount: parseFloat(amount) || 0,
      fee: generateRandomFee(),
      timestamp: new Date().toISOString(),
      status: "pending",
    };

    // Use functional update to avoid stale state
    setTransactions((prev) => [newTx, ...prev]);
    setIsSimulating(true);

    addNotification({
      type: "info",
      title: "Simulation Started",
      message: `Simulating ${selectedAction} transaction...`,
    });

    // Schedule status changes (confirmed -> finalized)
    const t1 = window.setTimeout(() => {
      setTransactions((prev) =>
        prev.map((t) => (t.id === newTx.id ? { ...t, status: "confirmed" } : t))
      );
    }, 2000);

    const t2 = window.setTimeout(() => {
      setTransactions((prev) =>
        prev.map((t) => (t.id === newTx.id ? { ...t, status: "finalized" } : t))
      );
      setIsSimulating(false);
    }, 4200);

    timersRef.current.push(t1 as unknown as number, t2 as unknown as number);
  }, [selectedAction, amount, addNotification]);

  const copyHash = useCallback(
    (hash: string) => {
      navigator.clipboard.writeText(hash);
      addNotification({
        type: "success",
        title: "Copied!",
        message: "Transaction hash copied to clipboard",
      });
    },
    [addNotification]
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-chart-4/10 text-chart-4";
      case "confirmed":
        return "bg-primary/10 text-primary";
      case "finalized":
        return "bg-accent/10 text-accent";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "confirmed":
        return <TrendingUp className="h-4 w-4" />;
      case "finalized":
        return <CheckCircle2 className="h-4 w-4" />;
      default:
        return null;
    }
  }, []);

  // memoized recent slice for rendering
  const recent = transactions.slice(0, 5);

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Simulator Input */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <Card className="bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border-border/50 border-l-2 border-l-primary animate-glow-pulse shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 bg-gradient-to-r from-chart-4 to-primary bg-clip-text text-transparent">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <Zap className="h-5 w-5 text-chart-4" />
              </motion.div>
              Transaction Simulator
            </CardTitle>
            <CardDescription>
              Create mock transactions for testing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Label htmlFor="action">Action Type</Label>
                <Select
                  value={selectedAction}
                  onValueChange={setSelectedAction}
                >
                  <SelectTrigger
                    id="action"
                    className="hover:glow-primary transition-all"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {transactionActions.map((action: string) => (
                      <SelectItem key={action} value={action}>
                        {action}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </motion.div>

              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <Label htmlFor="amount">Amount (ADA)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e: any) => setAmount(e.target.value)}
                  placeholder="100"
                  className="hover:glow-primary transition-all"
                />
              </motion.div>

              <motion.div
                className="flex items-end"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <Button
                  onClick={handleSimulate}
                  disabled={isSimulating || !amount}
                  className="w-full bg-gradient-to-r from-chart-4 to-chart-4/80 hover:from-chart-4 hover:to-chart-4 shadow-lg hover:shadow-xl transition-all duration-300 animate-glow-pulse"
                >
                  {isSimulating ? "Simulating..." : "Simulate Transaction"}
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Transactions List */}
      {transactions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border-border/50 border-l-2 border-l-accent shadow-lg">
            <CardHeader>
              <CardTitle className="text-base bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
                Recent Simulations
              </CardTitle>
              <CardDescription>
                {transactions.length} transaction(s)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {transactions.slice(0, 5).map((tx: SimulatedTx, idx: number) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: idx * 0.08, duration: 0.4 }}
                  whileHover={{ x: 5, scale: 1.02 }}
                  className="p-3 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{tx.action}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(tx.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge
                        variant="outline"
                        className={`gap-1 ${getStatusColor(tx.status)}`}
                      >
                        {getStatusIcon(tx.status)}
                        {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex gap-4">
                      <span className="text-muted-foreground">
                        Amount:{" "}
                        <span className="text-foreground font-mono">
                          {tx.amount} ADA
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        Fee:{" "}
                        <span className="text-foreground font-mono">
                          {tx.fee} ADA
                        </span>
                      </span>
                    </div>
                    <button
                      onClick={() => copyHash(tx.hash)}
                      className="flex items-center gap-1 px-2 py-1 rounded hover:bg-muted/50 transition-colors"
                    >
                      <Copy className="h-3 w-3" />
                      <span className="font-mono truncate max-w-[150px]">
                        {tx.hash.slice(0, 20)}...
                      </span>
                    </button>
                  </div>

                  {/* Progress bar for status */}
                  <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{
                        width:
                          tx.status === "pending"
                            ? "33%"
                            : tx.status === "confirmed"
                            ? "66%"
                            : "100%",
                      }}
                      transition={{ duration: 2 }}
                      className={`h-full ${
                        tx.status === "finalized"
                          ? "bg-accent"
                          : tx.status === "confirmed"
                          ? "bg-primary"
                          : "bg-chart-4"
                      }`}
                    />
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
