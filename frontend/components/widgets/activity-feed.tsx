"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Zap, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { activityEventTypes, activityEventCategories } from "@/lib/mock-data";

interface ActivityEvent {
  id: string;
  action: string;
  type: "AI Logs" | "Blockchain Logs" | "ZK Logs";
  badgeType: "INFO" | "DEBUG" | "ERROR";
  timestamp: string;
}

export function ActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  const intervalRef = useRef<number | null>(null);

  // Helper: find eventType for action
  const deriveEventType = useCallback((action: string) => {
    for (const category of activityEventCategories) {
      if (category.events.includes(action))
        return category.type as ActivityEvent["type"];
    }
    return "AI Logs" as ActivityEvent["type"];
  }, []);

  // Initialize events once and set an interval using refs to avoid re-creating timers
  useEffect(() => {
    const initial: ActivityEvent[] = [];
    const badgeTypes = ["INFO", "DEBUG", "ERROR"] as const;
    for (let i = 0; i < 8; i++) {
      const action = activityEventTypes[i % activityEventTypes.length];
      const eventType = deriveEventType(action);
      initial.push({
        id: `init-${i}`,
        action,
        type: eventType,
        badgeType: badgeTypes[i % badgeTypes.length],
        timestamp: new Date(Date.now() - (7 - i) * 10000).toISOString(),
      });
    }
    setEvents(initial);

    const generateRandomEvent = () => {
      const action =
        activityEventTypes[
          Math.floor(Math.random() * activityEventTypes.length)
        ];
      const eventType = deriveEventType(action);
      const badgeTypesLocal = ["INFO", "DEBUG", "ERROR"] as const;
      const newEvent: ActivityEvent = {
        id: Math.random().toString(36).substr(2, 9),
        action,
        type: eventType,
        badgeType:
          badgeTypesLocal[Math.floor(Math.random() * badgeTypesLocal.length)],
        timestamp: new Date().toISOString(),
      };
      setEvents((prev) => [newEvent, ...prev].slice(0, 50));
    };

    intervalRef.current = window.setInterval(
      generateRandomEvent,
      5000
    ) as unknown as number;
    return () => {
      if (intervalRef.current)
        window.clearInterval(intervalRef.current as unknown as number);
    };
  }, [deriveEventType]);

  const getBadgeColor = useCallback((type: string) => {
    switch (type) {
      case "INFO":
        return "bg-primary/10 text-primary";
      case "DEBUG":
        return "bg-muted text-muted-foreground";
      case "ERROR":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  }, []);

  const getTypeIcon = useCallback((type: string) => {
    switch (type) {
      case "AI Logs":
        return <Zap className="h-4 w-4" />;
      case "Blockchain Logs":
        return <Activity className="h-4 w-4" />;
      case "ZK Logs":
        return <Lock className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  }, []);

  const getTypeColor = useCallback((type: string) => {
    switch (type) {
      case "AI Logs":
        return "text-chart-4";
      case "Blockchain Logs":
        return "text-primary";
      case "ZK Logs":
        return "text-secondary";
      default:
        return "text-muted-foreground";
    }
  }, []);

  const filteredEvents = useMemo(() => {
    if (activeTab === "all") return events;
    if (activeTab === "ai") return events.filter((e) => e.type === "AI Logs");
    if (activeTab === "blockchain")
      return events.filter((e) => e.type === "Blockchain Logs");
    if (activeTab === "zk") return events.filter((e) => e.type === "ZK Logs");
    return events;
  }, [events, activeTab]);

  // Render only first 30 events for performance
  const renderedEvents = useMemo(
    () => filteredEvents.slice(0, 30),
    [filteredEvents]
  );

  // Memoized list item to avoid re-renders
  const ActivityItem = useCallback(
    React.memo(({ event, idx }: { event: ActivityEvent; idx: number }) => (
      <motion.div
        key={event.id}
        initial={{ opacity: 0, y: -10, x: -10 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={{ delay: idx * 0.02, duration: 0.25 }}
        whileHover={{ x: 5, backgroundColor: "rgba(var(--muted), 0.7)" }}
        className="p-3 rounded-lg bg-muted/30 border border-border/50 cursor-pointer transition-all"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <motion.div
              className={`mt-1 ${getTypeColor(event.type)}`}
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {getTypeIcon(event.type)}
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{event.action}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(event.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
          >
            <Badge
              variant="outline"
              className={`text-xs flex-shrink-0 ${getBadgeColor(
                event.badgeType
              )}`}
            >
              {event.badgeType}
            </Badge>
          </motion.div>
        </div>
      </motion.div>
    )),
    [getBadgeColor, getTypeColor, getTypeIcon]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm border-border/50 border-l-2 border-l-secondary shadow-lg hover:shadow-xl transition-shadow animate-glow-pulse">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 bg-gradient-to-r from-chart-4 to-primary bg-clip-text text-transparent">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Activity className="h-5 w-5 text-primary" />
            </motion.div>
            Agent Activity Feed
          </CardTitle>
          <CardDescription>Live events from your AI agent</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-4 bg-muted/50">
              <TabsTrigger
                value="all"
                className="transition-all hover:glow-primary"
              >
                All ({events.length})
              </TabsTrigger>
              <TabsTrigger
                value="ai"
                className="transition-all hover:glow-primary"
              >
                AI Logs
              </TabsTrigger>
              <TabsTrigger
                value="blockchain"
                className="transition-all hover:glow-primary"
              >
                Blockchain
              </TabsTrigger>
              <TabsTrigger
                value="zk"
                className="transition-all hover:glow-primary"
              >
                ZK Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              <ScrollArea className="h-[400px]">
                <div className="space-y-2 pr-4">
                  {filteredEvents.length > 0 ? (
                    filteredEvents.map((event: any, idx: number) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: -10, x: -10 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.3 }}
                        whileHover={{
                          x: 5,
                          backgroundColor: "rgba(var(--muted), 0.7)",
                        }}
                        className="p-3 rounded-lg bg-muted/30 border border-border/50 cursor-pointer transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <motion.div
                              className={`mt-1 ${getTypeColor(event.type)}`}
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              {getTypeIcon(event.type)}
                            </motion.div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">
                                {event.action}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(event.timestamp).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              delay: 0.3,
                            }}
                          >
                            <Badge
                              variant="outline"
                              className={`text-xs flex-shrink-0 ${getBadgeColor(
                                event.badgeType
                              )}`}
                            >
                              {event.badgeType}
                            </Badge>
                          </motion.div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                      No events in this category
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
