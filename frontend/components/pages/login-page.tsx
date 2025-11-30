"use client";

import React, { useState, useCallback, useMemo, Suspense } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/lib/store";
import { mockUser, mockAgent } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Hexagon,
  Wallet,
  Fingerprint,
  Mail,
  Loader2,
  Shield,
  Lock,
  Zap,
} from "lucide-react";

const BackgroundBlobs = React.memo(function BackgroundBlobs() {
  const style1 = useMemo(
    () => ({
      top: "25%",
      left: "25%",
      width: "24rem",
      height: "24rem",
      background: "var(--primary)",
    }),
    []
  );
  const style2 = useMemo(
    () => ({
      bottom: "25%",
      right: "25%",
      width: "24rem",
      height: "24rem",
      background: "var(--secondary)",
    }),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute rounded-full blur-3xl opacity-20"
        style={style1}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-20"
        style={style2}
      />
    </div>
  );
});

const BrandLogo = React.memo(function BrandLogo() {
  return (
    <div className="text-center mb-8">
      <div
        className="inline-flex items-center justify-center mb-4"
        style={{ animation: "scale-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
      >
        <div className="relative logo-glow">
          <Hexagon
            className="h-16 w-16 text-primary"
            fill="currentColor"
            fillOpacity={0.2}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold logo-letter text-glow-primary">
              M
            </span>
          </div>
        </div>
      </div>
      <h1 className="text-3xl font-bold mb-2 text-glow-primary">
        Masumi AI Agents
      </h1>
      <p className="text-muted-foreground">
        User-owned AI on Cardano blockchain
      </p>
    </div>
  );
});

const AuthButton = React.memo(function AuthButton({
  icon: Icon,
  label,
  onClick,
  method,
  loading,
}: {
  icon: any;
  label: string;
  onClick: (m: string) => void;
  method: string;
  loading: boolean;
}) {
  const handle = useCallback(() => onClick(method), [onClick, method]);
  return (
    <Button disabled={loading} onClick={handle} className="w-full">
      <div className="flex items-center gap-2">
        {loading ? (
          <Loader2 className="animate-spin h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
        <span>{label}</span>
      </div>
    </Button>
  );
});

export function LoginPage() {
  console.log("[LoginPage] Component mounted");
  const { setUser, setAgent, addNotification, user, agent } = useApp();
  const [loading, setLoading] = useState(false);
  const [verifyingText, setVerifyingText] = useState("");

  const simulateLogin = useCallback(
    async (method: string) => {
      console.log("[Login] Initiating login with:", method);
      setLoading(true);
      setVerifyingText("Connecting to Cardano network...");

      await new Promise((r) => setTimeout(r, 800));
      setVerifyingText("Verifying decentralized identity on Cardano...");

      await new Promise((r) => setTimeout(r, 1200));
      setVerifyingText("Validating ZK credentials...");

      await new Promise((r) => setTimeout(r, 600));
      setVerifyingText("Identity verified successfully!");

      await new Promise((r) => setTimeout(r, 400));

      console.log("[Login] Setting user and agent:", { mockUser, mockAgent });
      setUser(mockUser);
      setAgent(mockAgent);
      addNotification({
        type: "success",
        title: "Connected Successfully",
        message: `Logged in via ${method}`,
      });
      console.log("[Login] Login flow complete");
      setLoading(false);
    },
    [setUser, setAgent, addNotification]
  );
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <BackgroundBlobs />

      <div
        className="w-full max-w-md relative z-10"
        style={{ animation: "fade-in 0.5s ease-out" }}
      >
        <BrandLogo />

        <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle>Connect to Masumi</CardTitle>
            <CardDescription>Choose your authentication method</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {loading && (
              <div className="flex items-center justify-center gap-3 py-4 px-4 rounded-lg bg-primary/10 border border-primary/20 animate-in fade-in duration-300">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm text-primary font-medium">
                  {verifyingText}
                </span>
              </div>
            )}

            <Button
              variant="outline"
              className="w-full h-12 justify-start gap-3 hover:bg-accent/50 transition-colors bg-transparent"
              onClick={() => {
                console.log("[Button] Cardano Wallet clicked");
                simulateLogin("Cardano Wallet");
              }}
              disabled={loading}
            >
              <Wallet className="h-5 w-5 text-primary" />
              <span>Login with Cardano Wallet</span>
            </Button>

            <Button
              variant="outline"
              className="w-full h-12 justify-start gap-3 hover:bg-accent/50 transition-colors bg-transparent"
              onClick={() => {
                console.log("[Button] Atala PRISM DID clicked");
                simulateLogin("Atala PRISM DID");
              }}
              disabled={loading}
            >
              <Fingerprint className="h-5 w-5 text-secondary" />
              <span>Login with Atala PRISM DID</span>
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  disabled={loading}
                />
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  console.log("[Button] Email login clicked");
                  simulateLogin("Email");
                }}
                disabled={loading}
              >
                <Mail className="h-4 w-4 mr-2" />
                Continue with Email
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { icon: Shield, label: "ZK Privacy", desc: "Midnight Protocol" },
            { icon: Lock, label: "DID Auth", desc: "Atala PRISM" },
            { icon: Zap, label: "Smart Contracts", desc: "Plutus V2" },
          ].map((feature, i) => {
            const IconComp = feature.icon;
            return (
              <div
                key={feature.label}
                className="text-center"
                style={{
                  animation: `fade-in 0.6s ease-out ${
                    0.2 + i * 0.1
                  }s backwards`,
                }}
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-muted mb-2">
                  <IconComp className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium">{feature.label}</p>
                <p className="text-xs text-muted-foreground">{feature.desc}</p>
              </div>
            );
          })}
        </div>
        {/* Debug panel - temporary (helps reproduce clicks and store updates) */}
        <div className="mt-6 p-3 bg-muted/80 border border-border rounded-lg text-xs">
          <div className="flex items-center justify-between mb-2">
            <strong>Debug</strong>
            <div className="space-x-2">
              <button
                className="px-2 py-1 bg-primary text-white rounded text-[10px]"
                onClick={() => {
                  setUser(mockUser);
                  setAgent(mockAgent);
                  addNotification({
                    type: "info",
                    title: "Debug",
                    message: "Mock user set manually",
                  });
                }}
              >
                Set Mock Now
              </button>
              <button
                className="px-2 py-1 bg-red-600 text-white rounded text-[10px]"
                onClick={() => {
                  setUser(null);
                  setAgent(null);
                  addNotification({
                    type: "warning",
                    title: "Debug",
                    message: "User cleared",
                  });
                }}
              >
                Clear
              </button>
            </div>
          </div>
          <div className="mb-2">
            <div className="text-[11px] text-muted-foreground">Loading:</div>
            <div className="font-mono text-[12px]">{String(loading)}</div>
          </div>
          <div className="mb-2">
            <div className="text-[11px] text-muted-foreground">
              Verifying Text:
            </div>
            <div className="font-mono text-[12px]">{verifyingText || "-"}</div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">User:</div>
            <pre className="text-[11px] max-h-32 overflow-auto">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>
          <div className="mt-2">
            <div className="text-[11px] text-muted-foreground">Agent:</div>
            <pre className="text-[11px] max-h-32 overflow-auto">
              {JSON.stringify(agent, null, 2)}
            </pre>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
