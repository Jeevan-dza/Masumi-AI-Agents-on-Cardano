"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowUp } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";

export interface RoadmapItem {
  id: string;
  title: string;
  votes: number;
  status: "planned" | "in-progress" | "researching";
  hasVoted?: boolean;
}

interface RoadmapVotingProps {
  items?: RoadmapItem[];
}

const DEFAULT_ROADMAP = [
  {
    id: "1",
    title: "Multi-chain Support",
    votes: 234,
    status: "planned" as const,
  },
  {
    id: "2",
    title: "Advanced DAO Templates",
    votes: 189,
    status: "in-progress" as const,
  },
  { id: "3", title: "Mobile App", votes: 156, status: "planned" as const },
  {
    id: "4",
    title: "Custom AI Training",
    votes: 142,
    status: "researching" as const,
  },
];

export function RoadmapVoting({ items = DEFAULT_ROADMAP }: RoadmapVotingProps) {
  const { addNotification } = useApp();
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>(() =>
    items.map((item) => ({ ...item, hasVoted: false }))
  );

  const maxVotes = useMemo(
    () => Math.max(...roadmap.map((item) => item.votes)) || 1,
    [roadmap]
  );

  const handleVote = useCallback(
    (id: string) => {
      setRoadmap((prev) =>
        prev.map((item) =>
          item.id === id && !item.hasVoted
            ? { ...item, votes: item.votes + 1, hasVoted: true }
            : item
        )
      );

      setTimeout(() => {
        const item = roadmap.find((i) => i.id === id);
        addNotification({
          type: "success",
          title: "Vote Recorded!",
          message: `You voted for "${item?.title}"`,
        });
      }, 0);
    },
    [addNotification, roadmap]
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planned":
        return "bg-chart-4/10 text-chart-4";
      case "in-progress":
        return "bg-primary/10 text-primary";
      case "researching":
        return "bg-secondary/10 text-secondary";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "planned":
        return "Planned";
      case "in-progress":
        return "In Progress";
      case "researching":
        return "Researching";
      default:
        return status;
    }
  };

  const RoadmapRow = React.memo(function RoadmapRow({
    item,
    idx,
  }: {
    item: RoadmapItem;
    idx: number;
  }) {
    return (
      <motion.div
        key={item.id}
        initial={{ opacity: 0, x: -20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: idx * 0.06, duration: 0.35 }}
        whileHover={{ x: 5, scale: 1.02 }}
        className="p-4 rounded-lg bg-gradient-to-r from-muted/30 to-muted/10 border border-border/50 hover:border-primary/50 cursor-pointer shadow-md hover:shadow-lg transition-all"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <motion.h4
              className="font-medium text-sm mb-1 bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.06 + 0.1, duration: 0.25 }}
            >
              {item.title}
            </motion.h4>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.06 + 0.18 }}
            >
              <Badge
                variant="outline"
                className={`text-xs transition-all hover:glow-primary ${getStatusColor(
                  item.status
                )}`}
              >
                {getStatusLabel(item.status)}
              </Badge>
            </motion.div>
          </div>
          <motion.span
            className="text-sm font-semibold bg-gradient-to-r from-chart-4 to-primary bg-clip-text text-transparent ml-2"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: idx * 0.08 }}
          >
            {item.votes} votes
          </motion.span>
        </div>

        <motion.div
          className="mb-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: idx * 0.06 + 0.08 }}
        >
          <Progress
            value={(item.votes / (maxVotes || 1)) * 100}
            className="h-2 bg-muted/20 shadow-md"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.06 + 0.12 }}
        >
          <Button
            onClick={() => handleVote(item.id)}
            disabled={item.hasVoted}
            variant={item.hasVoted ? "outline" : "default"}
            size="sm"
            className={`w-full gap-2 transition-all ${
              !item.hasVoted
                ? "bg-gradient-to-r from-chart-4 to-chart-4/80 hover:from-chart-4 hover:to-chart-4 shadow-md hover:shadow-lg animate-glow-pulse"
                : ""
            }`}
          >
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowUp className="h-4 w-4" />
            </motion.div>
            {item.hasVoted ? "Voted" : "Upvote"}
          </Button>
        </motion.div>
      </motion.div>
    );
  });

  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
    >
      {roadmap.map((item, idx) => (
        <RoadmapRow key={item.id} item={item} idx={idx} />
      ))}
    </motion.div>
  );
}
