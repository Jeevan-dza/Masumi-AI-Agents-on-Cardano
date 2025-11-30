"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";

type Step = "idle" | "sensitive" | "proof" | "verified";

export function ZKProofVisualizer() {
  const { addNotification } = useApp();
  const [currentStep, setCurrentStep] = useState<Step>("idle");
  const [isAnimating, setIsAnimating] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleGenerateProof = useCallback(async () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentStep("sensitive");

    // Step delays, but guard against unmounted
    await new Promise((r) => setTimeout(r, 1500));
    if (!mountedRef.current) return;

    setCurrentStep("proof");
    await new Promise((r) => setTimeout(r, 1500));
    if (!mountedRef.current) return;

    setCurrentStep("verified");
    await new Promise((r) => setTimeout(r, 1500));
    if (!mountedRef.current) return;

    setIsAnimating(false);
    addNotification({
      type: "success",
      title: "ZK Proof Verified!",
      message:
        "Your proof has been verified on-chain without exposing sensitive data",
    });

    // Reset after 3 seconds
    await new Promise((r) => setTimeout(r, 3000));
    if (!mountedRef.current) return;
    setCurrentStep("idle");
  }, [isAnimating, addNotification]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border-border/50 border-l-2 border-l-secondary shadow-lg hover:shadow-xl transition-shadow animate-glow-pulse">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Shield className="h-5 w-5 text-secondary" />
            </motion.div>
            ZK Proof Visualizer
          </CardTitle>
          <CardDescription>
            Midnight Protocol – Privacy-Preserving Verification
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Demo Proof Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Button
              onClick={handleGenerateProof}
              disabled={isAnimating}
              className="w-full bg-gradient-to-r from-secondary to-secondary/80 hover:from-secondary hover:to-secondary shadow-lg hover:shadow-xl transition-all duration-300 animate-glow-pulse"
              size="lg"
            >
              {isAnimating ? "Generating Proof..." : "Generate Demo Proof"}
            </Button>
          </motion.div>

          {/* Visualization Steps */}
          <div className="space-y-4">
            {/* Step 1: Sensitive Data */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                currentStep === "sensitive"
                  ? "border-chart-4 bg-chart-4/10 shadow-lg"
                  : "border-border/30 bg-muted/20"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="relative w-8 h-8">
                  {currentStep === "sensitive" ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Eye className="h-8 w-8 text-chart-4 drop-shadow-lg" />
                    </motion.div>
                  ) : (
                    <EyeOff className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium">Step 1: Sensitive Data</h4>
                  <p className="text-xs text-muted-foreground">
                    Portfolio holdings, transaction history
                  </p>
                </div>
              </div>

              {currentStep === "sensitive" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 p-2 bg-background/50 rounded font-mono text-xs text-muted-foreground"
                >
                  <p>ADA Balance: ████████</p>
                  <p>Staking Rewards: ████████</p>
                  <p>Portfolio Value: ████████</p>
                  <p className="text-chart-4 mt-2">
                    ⚠ Data visible only in this step
                  </p>
                </motion.div>
              )}
            </motion.div>

            {/* Step 2: Proof Generated */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                currentStep === "proof"
                  ? "border-primary bg-primary/10"
                  : currentStep === "verified"
                  ? "border-primary bg-primary/10"
                  : "border-border/30 bg-muted/20"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="relative w-8 h-8">
                  {currentStep === "proof" ? (
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <Shield className="h-8 w-8 text-primary" />
                    </motion.div>
                  ) : currentStep === "verified" ? (
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                  ) : (
                    <Shield className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium">Step 2: Proof Generated</h4>
                  <p className="text-xs text-muted-foreground">
                    Zero-knowledge cryptographic proof
                  </p>
                </div>
              </div>

              {(currentStep === "proof" || currentStep === "verified") && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 p-2 bg-background/50 rounded font-mono text-xs break-all text-primary"
                >
                  <p className="text-muted-foreground mb-1">Proof Hash:</p>
                  <p>
                    0x7a4f8e2d9c1b5a3f6e8d2c1a9f7b5e3d1c6a8f2e4d7b9a1c3e5f7d9b2c4a6e
                  </p>
                </motion.div>
              )}
            </motion.div>

            {/* Step 3: Verified On-Chain */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                currentStep === "verified"
                  ? "border-accent bg-accent/10"
                  : "border-border/30 bg-muted/20"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="relative w-8 h-8">
                  {currentStep === "verified" ? (
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <CheckCircle2 className="h-8 w-8 text-accent" />
                    </motion.div>
                  ) : (
                    <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium">Step 3: Verified On-Chain</h4>
                  <p className="text-xs text-muted-foreground">
                    Proof committed to Cardano blockchain
                  </p>
                </div>
              </div>

              {currentStep === "verified" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 p-2 bg-background/50 rounded font-mono text-xs"
                >
                  <p className="text-muted-foreground mb-1">
                    Block Height: 9847562
                  </p>
                  <p className="text-accent">✓ Verification Complete</p>
                  <p className="text-muted-foreground mt-2">
                    Your sensitive data was never exposed on-chain.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* Info Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="p-3 rounded-lg bg-secondary/10 border border-secondary/20 shadow-lg glow-secondary hover:glow-lg transition-shadow"
          >
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-secondary">
                Midnight Protocol:
              </span>{" "}
              Zero-knowledge proofs ensure complete privacy. Verify statements
              on-chain without revealing the underlying data. Powered by
              advanced cryptography.
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
