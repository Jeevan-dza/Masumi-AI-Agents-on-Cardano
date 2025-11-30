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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  HelpCircle,
  Bug,
  Lightbulb,
  MessageSquare,
  Vote,
  Send,
  CheckCircle2,
  Clock,
  ArrowUp,
} from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { RoadmapVoting, RoadmapItem } from "@/components/widgets/roadmap-voting";

const roadmapItems: RoadmapItem[] = [
  { id: "1", title: "Multi-chain Support", votes: 234, status: "planned" },
  {
    id: "2",
    title: "Advanced DAO Templates",
    votes: 189,
    status: "in-progress",
  },
  { id: "3", title: "Mobile App", votes: 156, status: "planned" },
  { id: "4", title: "Custom AI Training", votes: 142, status: "researching" },
];

export function SupportPage() {
  const { addNotification } = useApp();
  const [activeTab, setActiveTab] = useState<"bug" | "feature" | "chat">("bug");

  const handleSubmit = (type: string) => {
    addNotification({
      type: "success",
      title: "Submitted!",
      message: `Your ${type} has been submitted successfully`,
    });
  };

  return (
    <div className="space-y-6" data-demo-section="support">
      <div>
        <h1 className="text-2xl font-bold">Feedback & Support</h1>
        <p className="text-muted-foreground">Get help and share your ideas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-2">
            <Button
              variant={activeTab === "bug" ? "default" : "outline"}
              onClick={() => setActiveTab("bug")}
              className="gap-2"
            >
              <Bug className="h-4 w-4" />
              Bug Report
            </Button>
            <Button
              variant={activeTab === "feature" ? "default" : "outline"}
              onClick={() => setActiveTab("feature")}
              className="gap-2"
            >
              <Lightbulb className="h-4 w-4" />
              Feature Request
            </Button>
            <Button
              variant={activeTab === "chat" ? "default" : "outline"}
              onClick={() => setActiveTab("chat")}
              className="gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Support Chat
            </Button>
          </div>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {activeTab === "bug" && (
                  <Bug className="h-5 w-5 text-destructive" />
                )}
                {activeTab === "feature" && (
                  <Lightbulb className="h-5 w-5 text-chart-4" />
                )}
                {activeTab === "chat" && (
                  <MessageSquare className="h-5 w-5 text-primary" />
                )}
                {activeTab === "bug" && "Report a Bug"}
                {activeTab === "feature" && "Request a Feature"}
                {activeTab === "chat" && "Support Chat"}
              </CardTitle>
              <CardDescription>
                {activeTab === "bug" && "Help us improve by reporting issues"}
                {activeTab === "feature" && "Share your ideas for new features"}
                {activeTab === "chat" && "Chat with our support team"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Brief description of your issue or idea"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide more details..."
                  className="min-h-[150px]"
                />
              </div>
              <Button
                onClick={() => handleSubmit(activeTab)}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                Submit
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Vote className="h-5 w-5 text-primary" />
                Roadmap Voting
              </CardTitle>
              <CardDescription>Vote on upcoming features</CardDescription>
            </CardHeader>
            <CardContent>
              <RoadmapVoting items={roadmapItems} />
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                Quick Help
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
              >
                Getting Started Guide
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
              >
                FAQ
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
              >
                API Documentation
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start bg-transparent"
              >
                Community Discord
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
