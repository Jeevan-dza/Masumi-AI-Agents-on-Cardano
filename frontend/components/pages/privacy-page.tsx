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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  Copy,
  ExternalLink,
  Moon,
} from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { ZKProofVisualizer } from "@/components/widgets/zk-proof-visualizer";

export function PrivacyPage() {
  const { privacyMode, setPrivacyMode, addNotification } = useApp();
  const [zkProofs] = useState([
    {
      id: "zk-001",
      hash: "zk_proof_a8f7d6e5c4b3a2918273645ffed9c8b7a654321",
      type: "Identity Verification",
      status: "valid",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: "zk-002",
      hash: "zk_proof_1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0",
      type: "Transaction Privacy",
      status: "valid",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "zk-003",
      hash: "zk_proof_fedcba9876543210fedcba9876543210fedcba98",
      type: "Data Access",
      status: "valid",
      timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    },
  ]);

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    addNotification({
      type: "info",
      title: "Copied!",
      message: "ZK proof hash copied to clipboard",
    });
  };

  return (
    <div className="space-y-6" data-demo-section="privacy">
      <div>
        <h1 className="text-2xl font-bold">Privacy (Zero-Knowledge)</h1>
        <p className="text-muted-foreground">Powered by Midnight Protocol</p>
      </div>

      <ZKProofVisualizer />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-secondary" />
              Privacy Mode
            </CardTitle>
            <CardDescription>
              Enable enhanced privacy with zero-knowledge proofs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                {privacyMode ? (
                  <EyeOff className="h-6 w-6 text-secondary" />
                ) : (
                  <Eye className="h-6 w-6 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium">Privacy Mode</p>
                  <p className="text-sm text-muted-foreground">
                    {privacyMode
                      ? "All actions are ZK protected"
                      : "Standard on-chain visibility"}
                  </p>
                </div>
              </div>
              <Switch checked={privacyMode} onCheckedChange={setPrivacyMode} />
            </div>

            <motion.div
              initial={false}
              animate={{ opacity: privacyMode ? 1 : 0.5 }}
              className={`p-6 rounded-lg border-2 border-dashed ${
                privacyMode
                  ? "border-secondary bg-secondary/5"
                  : "border-border"
              }`}
            >
              <div className="text-center">
                <Moon className="h-12 w-12 mx-auto mb-4 text-secondary" />
                <h3 className="font-semibold mb-2">Midnight Protocol</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Zero-knowledge proofs ensure your personal data is never
                  exposed on-chain. All computations are verified without
                  revealing sensitive information.
                </p>
              </div>
            </motion.div>

            <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-accent">
                    No Personal Data Exposed
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your identity and transaction details remain private while
                    maintaining verifiability on the Cardano blockchain.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Midnight Validator Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge className="bg-accent/20 text-accent border-accent">
                Active
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Proofs Validated
              </span>
              <span className="font-medium">1,247</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Uptime</span>
              <span className="font-medium text-accent">99.99%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Last Sync</span>
              <span className="font-medium">2 min ago</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-secondary" />
            Encrypted Proof Viewer
          </CardTitle>
          <CardDescription>
            Recent zero-knowledge proofs generated
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {zkProofs.map((proof, i) => (
              <motion.div
                key={proof.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-lg bg-muted/50 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <Shield className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{proof.type}</p>
                    <code className="text-xs text-muted-foreground truncate block max-w-[200px]">
                      {proof.hash}
                    </code>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-accent/20 text-accent border-accent">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {proof.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyHash(proof.hash)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
