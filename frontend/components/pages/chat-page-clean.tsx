"use client";

import React, { useCallback, useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { mockChatMessages, mockUser, mockWalletTokens } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Save } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: string;
};
type SavedPrompt = {
  id: string;
  title: string;
  prompt: string;
  tags?: string[];
};

const STORAGE_KEY = "masumi.saved_prompts";
const DEFAULT_PROMPTS: SavedPrompt[] = [
  {
    id: "p1",
    title: "Estimate Fee",
    prompt: "Estimate the Cardano transaction fee for: ",
  },
  {
    id: "p2",
    title: "Explain UTxO",
    prompt: "Explain the UTxO set and balances for address: ",
  },
  {
    id: "p3",
    title: "Optimize Plutus",
    prompt: "Suggest gas/size optimizations for this Plutus script: ",
  },
  {
    id: "p4",
    title: "Summarize TXs",
    prompt: "Summarize these transactions and flag risky ops: ",
  },
  {
    id: "p5",
    title: "Signing Payload",
    prompt: "Create a signing payload for this transaction skeleton: ",
  },
];

// Filter out unwanted quick actions
const sanitizePrompts = (list: SavedPrompt[]) =>
  list.filter(
    (p) =>
      !/^\s*explain\s*code\s*$/i.test(p.title) &&
      !/^\s*fix\s*bug\s*$/i.test(p.title)
  );

// Memoized message row for virtualization
const MessageRow = React.memo(function MessageRow({
  message,
}: {
  message: Message;
}) {
  return (
    <div
      className={cn(
        "p-3 rounded-md",
        message.role === "user"
          ? "bg-primary/10 text-primary-foreground"
          : "bg-muted"
      )}
    >
      <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-bold">
        {message.role}
      </div>
      <div className="whitespace-pre-wrap">{message.content}</div>
    </div>
  );
});

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>(() => [
    ...mockChatMessages,
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => {
    try {
      const raw =
        typeof window !== "undefined"
          ? localStorage.getItem(STORAGE_KEY)
          : null;
      return raw ? JSON.parse(raw) : DEFAULT_PROMPTS;
    } catch (e) {
      return DEFAULT_PROMPTS;
    }
  });

  const { toast } = useToast();
  const [liveMode, setLiveMode] = useState<boolean | null>(null);
  const [additionalContext, setAdditionalContext] = useState("");
  const [structuredContext, setStructuredContext] = useState("");
  const [useStructuredAsContext, setUseStructuredAsContext] = useState(false);
  const [structuredIsJSON, setStructuredIsJSON] = useState(true);

  useEffect(() => {
    try {
      if (typeof window !== "undefined")
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPrompts));
    } catch {}
  }, [savedPrompts]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/chat", { method: "GET" })
      .then((r) => r.json())
      .then((json) => mounted && setLiveMode(!!json?.live))
      .catch(() => mounted && setLiveMode(false));
    return () => void (mounted = false);
  }, []);

  const appendMessage = useCallback(
    (m: Message) => setMessages((s) => [...s, m].slice(-200)),
    []
  );

  const handleSend = useCallback(
    async (overridePrompt?: string) => {
      const prompt = (overridePrompt ?? input).trim();
      if (!prompt) return;
      appendMessage({
        id: Date.now().toString(),
        role: "user",
        content: prompt,
        createdAt: new Date().toISOString(),
      });
      setInput("");
      setIsTyping(true);

      // Create assistant message placeholder
      const assistantMessageId = Date.now().toString() + "-a";
      appendMessage({
        id: assistantMessageId,
        role: "assistant",
        content: "Thinking...", // Temporary text
        createdAt: new Date().toISOString(),
      });

      // --- FIXED FETCH LOGIC STARTS HERE ---
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: prompt, // Critical: Backend expects "message"
            prompt,
            additionalContext: additionalContext || undefined,
            structuredContext: useStructuredAsContext
              ? structuredContext
              : undefined,
            structuredIsJSON,
          }),
        });

        if (!res.ok) throw new Error(`Chat API failed: ${res.status}`);

        const data = await res.json();

        // The Universal Translator: Check all possible names
        const aiResponseText =
          data.content ||
          data.message ||
          data.reply ||
          "⚠️ No text received from AI";

        // Update the message in the UI
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: aiResponseText }
              : msg
          )
        );

        setLiveMode(true);
      } catch (e) {
        toast({ title: "Chat failed", description: String(e) });
        // Update message to show error
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: "⚠️ Error: Could not connect to AI brain." }
              : msg
          )
        );
      } finally {
        setIsTyping(false);
      }
      // --- FIXED FETCH LOGIC ENDS HERE ---
    },
    [
      input,
      additionalContext,
      structuredContext,
      useStructuredAsContext,
      structuredIsJSON,
      appendMessage,
      toast,
    ]
  );

  const savePrompt = useCallback(
    (p: SavedPrompt) => {
      setSavedPrompts((s) => sanitizePrompts([p, ...s]).slice(0, 50));
      toast({ title: "Saved prompt", description: p.title });
    },
    [toast]
  );
  const usePrompt = useCallback(
    (p: SavedPrompt) => handleSend(p.prompt),
    [handleSend]
  );

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-2xl font-semibold">AI Chat</h1>
          {liveMode === null ? (
            <span className="text-xs text-muted-foreground">
              Checking AI...
            </span>
          ) : liveMode ? (
            <span className="text-xs px-2 py-1 rounded bg-green-600/15 text-green-400">
              Live AI
            </span>
          ) : (
            <span className="text-xs px-2 py-1 rounded bg-amber-500/10 text-amber-400">
              Fallback
            </span>
          )}
        </div>

        <Card className="p-4 space-y-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {messages.map((m) => (
              <MessageRow key={m.id} message={m} />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-start">
            <div className="md:col-span-3">
              <Label>Message</Label>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={() => handleSend()} className="w-full">
                Send
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary" className="w-full">
                    Provide Info
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <div className="space-y-3">
                    <div>
                      <Label>Additional Context (optional)</Label>
                      <Textarea
                        value={additionalContext}
                        onChange={(e) => setAdditionalContext(e.target.value)}
                        className="min-h-[80px]"
                        placeholder="Add notes or context that will be included with the request"
                      />
                      <p className="text-xs text-muted-foreground">
                        This text is stored locally and sent with your next
                        message.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Label>Structured Info</Label>
                        <div className="ml-auto flex items-center gap-2">
                          <button
                            type="button"
                            className={
                              structuredIsJSON
                                ? "px-2 py-1 rounded bg-secondary text-secondary-foreground"
                                : "px-2 py-1 rounded bg-transparent border"
                            }
                            onClick={() => setStructuredIsJSON(true)}
                          >
                            JSON
                          </button>
                          <button
                            type="button"
                            className={
                              !structuredIsJSON
                                ? "px-2 py-1 rounded bg-secondary text-secondary-foreground"
                                : "px-2 py-1 rounded bg-transparent border"
                            }
                            onClick={() => setStructuredIsJSON(false)}
                          >
                            Plain
                          </button>
                        </div>
                      </div>
                      <Textarea
                        value={structuredContext}
                        onChange={(e) => setStructuredContext(e.target.value)}
                        placeholder={
                          structuredIsJSON
                            ? '{ "walletAddress": "addr...", "adaBalance": 123 }'
                            : "Paste structured info or notes here..."
                        }
                        className="min-h-[120px]"
                      />
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          id="use-structured"
                          type="checkbox"
                          checked={useStructuredAsContext}
                          onChange={(e) =>
                            setUseStructuredAsContext(e.target.checked)
                          }
                        />
                        <label htmlFor="use-structured" className="text-sm">
                          Include this structured info as context for the next
                          message
                        </label>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        onClick={() =>
                          toast({
                            title: "Context saved",
                            description: "Saved locally",
                          })
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {isTyping && (
            <div className="text-sm text-muted-foreground">AI is typing...</div>
          )}

          <div className="pt-2 border-t flex gap-2 flex-wrap items-center">
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4 opacity-80" />
              <div className="text-sm font-medium">Saved Prompts</div>
            </div>
            {useMemo(
              () =>
                savedPrompts.map((p) => (
                  <Button
                    key={p.id}
                    variant="ghost"
                    onClick={() => usePrompt(p)}
                  >
                    {p.title}
                  </Button>
                )),
              [savedPrompts, usePrompt]
            )}
            <Button
              variant="ghost"
              onClick={() => {
                // insert mock wallet info into structured context for Cardano-specific prompts
                const payload = {
                  walletAddress: mockUser.walletAddress,
                  network: mockUser.network,
                  adaBalance: mockUser.adaBalance,
                  tokens: mockWalletTokens,
                };
                setStructuredContext(JSON.stringify(payload, null, 2));
                setUseStructuredAsContext(true);
                toast({
                  title: "Wallet info inserted",
                  description: "Mock wallet info added to structured context",
                });
              }}
            >
              Insert Wallet Info
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                savePrompt({
                  id: Date.now().toString(),
                  title: input.slice(0, 24) || "Quick",
                  prompt: input || "",
                })
              }
            >
              Save Current
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
