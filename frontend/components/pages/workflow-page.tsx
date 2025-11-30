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
import { Badge } from "@/components/ui/badge";
import {
  GitBranch,
  Zap,
  Bot,
  Shield,
  FileCode,
  Vote,
  Play,
  Trash2,
  GripVertical,
  ArrowDown,
  CheckCircle2,
} from "lucide-react";
import { motion, Reorder } from "framer-motion";

interface WorkflowNode {
  id: string;
  type: "trigger" | "ai-action" | "zk-proof" | "smart-contract" | "dao-action";
  label: string;
  config?: Record<string, string>;
}

const nodeTypes = [
  {
    type: "trigger",
    label: "Trigger",
    icon: Zap,
    color: "bg-chart-4 text-chart-4",
  },
  {
    type: "ai-action",
    label: "AI Action",
    icon: Bot,
    color: "bg-primary text-primary",
  },
  {
    type: "zk-proof",
    label: "ZK Proof",
    icon: Shield,
    color: "bg-secondary text-secondary",
  },
  {
    type: "smart-contract",
    label: "Smart Contract",
    icon: FileCode,
    color: "bg-accent text-accent",
  },
  {
    type: "dao-action",
    label: "DAO Action",
    icon: Vote,
    color: "bg-destructive text-destructive",
  },
] as const;

export function WorkflowPage() {
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    { id: "1", type: "trigger", label: "Daily at 9:00 AM" },
    { id: "2", type: "ai-action", label: "Analyze Portfolio" },
    { id: "3", type: "zk-proof", label: "Generate Privacy Proof" },
    { id: "4", type: "smart-contract", label: "Execute Rebalance" },
  ]);
  const [simulating, setSimulating] = useState(false);
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const addNode = (type: WorkflowNode["type"]) => {
    const newNode: WorkflowNode = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      label: nodeTypes.find((n) => n.type === type)?.label || "New Node",
    };
    setNodes([...nodes, newNode]);
  };

  const removeNode = (id: string) => {
    setNodes(nodes.filter((n) => n.id !== id));
  };

  const simulateWorkflow = async () => {
    setSimulating(true);
    for (const node of nodes) {
      setActiveNode(node.id);
      await new Promise((r) => setTimeout(r, 1000));
    }
    setActiveNode(null);
    setSimulating(false);
  };

  const getNodeStyle = (type: WorkflowNode["type"]) => {
    return nodeTypes.find((n) => n.type === type) || nodeTypes[0];
  };

  return (
    <div className="space-y-6" data-demo-section="workflow">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Workflow Builder</h1>
          <p className="text-muted-foreground">
            Create automated on-chain workflows
          </p>
        </div>
        <Button
          onClick={simulateWorkflow}
          disabled={simulating || nodes.length === 0}
        >
          <Play className="h-4 w-4 mr-2" />
          {simulating ? "Simulating..." : "Simulate Workflow"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-sm">Add Nodes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {nodeTypes.map((nodeType) => (
              <Button
                key={nodeType.type}
                variant="outline"
                className="w-full justify-start gap-2 bg-transparent"
                onClick={() => addNode(nodeType.type)}
              >
                <div
                  className={`p-1 rounded ${nodeType.color.split(" ")[0]}/20`}
                >
                  <nodeType.icon
                    className={`h-4 w-4 ${nodeType.color.split(" ")[1]}`}
                  />
                </div>
                {nodeType.label}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="glass lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-primary" />
              Workflow Canvas
            </CardTitle>
            <CardDescription>Drag to reorder nodes</CardDescription>
          </CardHeader>
          <CardContent>
            {nodes.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Add nodes to build your workflow</p>
              </div>
            ) : (
              <Reorder.Group
                values={nodes}
                onReorder={setNodes}
                className="space-y-3"
              >
                {nodes.map((node, i) => {
                  const style = getNodeStyle(node.type);
                  const isActive = activeNode === node.id;
                  const isCompleted =
                    simulating &&
                    activeNode &&
                    nodes.findIndex((n) => n.id === activeNode) > i;

                  return (
                    <div key={node.id}>
                      <Reorder.Item
                        value={node}
                        className={`p-4 rounded-lg border transition-all cursor-grab active:cursor-grabbing ${
                          isActive
                            ? "bg-primary/10 border-primary shadow-lg shadow-primary/20"
                            : isCompleted
                            ? "bg-accent/10 border-accent"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <div
                            className={`p-2 rounded-lg ${
                              style.color.split(" ")[0]
                            }/20`}
                          >
                            <style.icon
                              className={`h-5 w-5 ${style.color.split(" ")[1]}`}
                            />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{node.label}</p>
                            <p className="text-xs text-muted-foreground capitalize">
                              {node.type.replace("-", " ")}
                            </p>
                          </div>
                          {isCompleted && (
                            <CheckCircle2 className="h-5 w-5 text-accent" />
                          )}
                          {isActive && (
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{
                                repeat: Number.POSITIVE_INFINITY,
                                duration: 1,
                              }}
                              className="w-3 h-3 rounded-full bg-primary"
                            />
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => removeNode(node.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </Reorder.Item>
                      {i < nodes.length - 1 && (
                        <div className="flex justify-center py-1">
                          <ArrowDown className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </Reorder.Group>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-sm">Execution Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Nodes</span>
                <span>{nodes.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Est. Duration</span>
                <span>{nodes.length * 2}s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Est. Cost</span>
                <span>{(nodes.length * 0.15).toFixed(2)} ADA</span>
              </div>
            </div>
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Node Types</p>
              <div className="flex flex-wrap gap-1">
                {[...new Set(nodes.map((n) => n.type))].map((type) => {
                  const style = getNodeStyle(type);
                  return (
                    <Badge
                      key={type}
                      variant="outline"
                      className={`text-xs ${style.color.split(" ")[1]}`}
                    >
                      {nodes.filter((n) => n.type === type).length}x{" "}
                      {style.label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
