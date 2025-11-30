"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ScrollText,
  Bot,
  Database,
  Shield,
  Download,
  RefreshCw,
  Search,
} from "lucide-react";
import { motion } from "framer-motion";
import { ActivityFeed } from "@/components/widgets/activity-feed";

const generateLogs = (type: string, count: number) => {
  const actions = {
    ai: [
      "Query processed",
      "Response generated",
      "Context updated",
      "Memory accessed",
      "Task executed",
    ],
    blockchain: [
      "Transaction submitted",
      "Block confirmed",
      "Smart contract called",
      "Token transferred",
      "Stake delegated",
    ],
    zk: [
      "Proof generated",
      "Proof verified",
      "Commitment created",
      "Witness computed",
      "Circuit executed",
    ],
  };

  const levels = ["INFO", "DEBUG", "WARN"];

  return Array.from({ length: count }, (_, i) => ({
    id: `${type}-${i}`,
    timestamp: new Date(
      Date.now() - i * 60000 * Math.random() * 10
    ).toISOString(),
    level: levels[Math.floor(Math.random() * levels.length)],
    message:
      actions[type as keyof typeof actions][Math.floor(Math.random() * 5)],
    details: `Operation completed in ${Math.floor(Math.random() * 500)}ms`,
  }));
};

export function SystemLogsPage() {
  const [aiLogs] = useState(generateLogs("ai", 20));
  const [blockchainLogs] = useState(generateLogs("blockchain", 20));
  const [zkLogs] = useState(generateLogs("zk", 20));
  const [searchQuery, setSearchQuery] = useState("");

  const getLevelColor = (level: string) => {
    switch (level) {
      case "INFO":
        return "text-primary";
      case "DEBUG":
        return "text-muted-foreground";
      case "WARN":
        return "text-chart-4";
      case "ERROR":
        return "text-destructive";
      default:
        return "text-foreground";
    }
  };

  const LogList = ({ logs }: { logs: typeof aiLogs }) => {
    const filtered = logs.filter(
      (log) =>
        log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <ScrollArea className="h-[500px]">
        <div className="space-y-2 pr-4">
          {filtered.length > 0 ? (
            filtered.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="p-3 rounded-lg bg-muted/30 font-mono text-sm"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs ${getLevelColor(log.level)}`}
                  >
                    {log.level}
                  </Badge>
                </div>
                <p className="text-foreground">{log.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {log.details}
                </p>
              </motion.div>
            ))
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No logs match your search
            </div>
          )}
        </div>
      </ScrollArea>
    );
  };

  return (
    <div className="space-y-6" data-demo-section="logs">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Logs</h1>
          <p className="text-muted-foreground">Monitor all system activity</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Logs
          </Button>
        </div>
      </div>

      <ActivityFeed />

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5 text-primary" />
            System Events
          </CardTitle>
          <CardDescription>Search and filter system logs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs by message or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Tabs defaultValue="ai">
            <TabsList className="mb-4">
              <TabsTrigger value="ai" className="gap-2">
                <Bot className="h-4 w-4" />
                AI Logs
              </TabsTrigger>
              <TabsTrigger value="blockchain" className="gap-2">
                <Database className="h-4 w-4" />
                Blockchain Logs
              </TabsTrigger>
              <TabsTrigger value="zk" className="gap-2">
                <Shield className="h-4 w-4" />
                ZK Logs
              </TabsTrigger>
            </TabsList>
            <TabsContent value="ai">
              <LogList logs={aiLogs} />
            </TabsContent>
            <TabsContent value="blockchain">
              <LogList logs={blockchainLogs} />
            </TabsContent>
            <TabsContent value="zk">
              <LogList logs={zkLogs} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
