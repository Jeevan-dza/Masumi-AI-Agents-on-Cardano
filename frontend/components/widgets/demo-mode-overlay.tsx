"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type DemoStep =
  | "dashboard"
  | "workflow"
  | "privacy"
  | "security"
  | "logs"
  | "support"
  | null;

interface DemoStepConfig {
  id: DemoStep;
  title: string;
  description: string;
  targetSelector: string;
}

const DEMO_STEPS: DemoStepConfig[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    description:
      "Welcome to Masumi AI! This is your control center. Here you can see your agent status, recent activity, and key metrics at a glance.",
    targetSelector: "[data-demo-section='dashboard']",
  },
  {
    id: "workflow",
    title: "Workflow Builder",
    description:
      "Create automated on-chain workflows by chaining together AI actions, smart contracts, ZK proofs, and DAO votes. Drag to reorder, simulate to test.",
    targetSelector: "[data-demo-section='workflow']",
  },
  {
    id: "privacy",
    title: "Privacy (Zero-Knowledge)",
    description:
      "Powered by Midnight Protocol. Use ZK proofs to verify transactions privately without exposing sensitive data on-chain. Enable privacy mode for full protection.",
    targetSelector: "[data-demo-section='privacy']",
  },
  {
    id: "security",
    title: "Security",
    description:
      "Manage permissions, view connected wallets, enable 2FA, and control which smart contracts your agent can interact with. Your security, your rules.",
    targetSelector: "[data-demo-section='security']",
  },
  {
    id: "logs",
    title: "System Logs",
    description:
      "Monitor all AI, blockchain, and ZK operations in real-time. Search through logs, export reports, and understand exactly what your agent is doing.",
    targetSelector: "[data-demo-section='logs']",
  },
  {
    id: "support",
    title: "Support & Roadmap",
    description:
      "Vote on upcoming features, submit feedback, report bugs, and chat with our support team. Your voice shapes the future of Masumi AI.",
    targetSelector: "[data-demo-section='support']",
  },
];

export function DemoModeOverlay() {
  const [activeStep, setActiveStep] = useState<DemoStep>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!activeStep || activeStep === null) {
      setPosition(null);
      return;
    }

    const step = DEMO_STEPS.find((s) => s.id === activeStep);
    if (!step) return;

    const element = document.querySelector(step.targetSelector);
    if (element) {
      const rect = element.getBoundingClientRect();
      setPosition({
        top: rect.top + window.scrollY - 100,
        left: rect.left + window.scrollX - 50,
      });
    }
  }, [activeStep]);

  const handleStart = () => {
    setStepIndex(0);
    setActiveStep(DEMO_STEPS[0].id);
  };

  const handleNext = () => {
    if (stepIndex < DEMO_STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
      setActiveStep(DEMO_STEPS[stepIndex + 1].id);
    } else {
      handleExit();
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      setActiveStep(DEMO_STEPS[stepIndex - 1].id);
    }
  };

  const handleExit = () => {
    setActiveStep(null);
    setStepIndex(0);
    setPosition(null);
  };

  const currentStep = DEMO_STEPS[stepIndex];

  return (
    <>
      {/* Demo Start Button - Render in parent context */}
      <div id="demo-trigger" />

      <AnimatePresence>
        {activeStep && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={handleExit}
            />

            {/* Tooltip/Card */}
            {position && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                className="fixed bg-card border border-border rounded-lg shadow-xl p-6 w-96 z-50"
                style={{
                  top: `${position.top}px`,
                  left: `${position.left}px`,
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Step {stepIndex + 1} of {DEMO_STEPS.length}
                    </span>
                  </div>
                  <button
                    onClick={handleExit}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-semibold mb-2">
                  {currentStep.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  {currentStep.description}
                </p>

                {/* Progress Bar */}
                <div className="h-1 bg-muted rounded-full overflow-hidden mb-4">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{
                      width: `${((stepIndex + 1) / DEMO_STEPS.length) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-primary"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBack}
                    disabled={stepIndex === 0}
                    className="flex-1"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <Button size="sm" onClick={handleNext} className="flex-1">
                    {stepIndex === DEMO_STEPS.length - 1 ? (
                      <>
                        Finish
                        <X className="h-4 w-4 ml-1" />
                      </>
                    ) : (
                      <>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      {/* Demo Start Button - positioned in top nav */}
      {!activeStep && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          id="demo-button-container"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={handleStart}
            className="gap-2"
          >
            ✨ Start Demo
          </Button>
        </motion.div>
      )}
    </>
  );
}

// Expose demo control methods for external use
export const demoModeControls = {
  startDemo: () => {
    const container = document.getElementById("demo-trigger");
    if (container) {
      const event = new Event("startDemo");
      container.dispatchEvent(event);
    }
  },
};
