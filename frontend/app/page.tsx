"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/lib/store";
import { LoginPage } from "@/components/pages/login-page";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

// Lazy-load page components for faster initial load
const DashboardPage = dynamic(
  () =>
    import("@/components/pages/dashboard-page").then((mod) => ({
      default: mod.DashboardPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const ChatPage = dynamic(() => import("@/components/pages/chat-page-clean"), {
  loading: () => (
    <div className="flex items-center justify-center h-96">Loading...</div>
  ),
});
const TasksPage = dynamic(
  () =>
    import("@/components/pages/tasks-page").then((mod) => ({
      default: mod.TasksPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const OnChainLogsPage = dynamic(
  () =>
    import("@/components/pages/on-chain-logs-page").then((mod) => ({
      default: mod.OnChainLogsPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const MemoryPage = dynamic(
  () =>
    import("@/components/pages/memory-page").then((mod) => ({
      default: mod.MemoryPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const DaoPage = dynamic(
  () =>
    import("@/components/pages/dao-page").then((mod) => ({
      default: mod.DaoPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const WorkflowPage = dynamic(
  () =>
    import("@/components/pages/workflow-page").then((mod) => ({
      default: mod.WorkflowPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const PrivacyPage = dynamic(
  () =>
    import("@/components/pages/privacy-page").then((mod) => ({
      default: mod.PrivacyPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const SecurityPage = dynamic(
  () =>
    import("@/components/pages/security-page").then((mod) => ({
      default: mod.SecurityPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const DocsPage = dynamic(
  () =>
    import("@/components/pages/docs-page").then((mod) => ({
      default: mod.DocsPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const SystemLogsPage = dynamic(
  () =>
    import("@/components/pages/system-logs-page").then((mod) => ({
      default: mod.SystemLogsPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);
const SupportPage = dynamic(
  () =>
    import("@/components/pages/support-page").then((mod) => ({
      default: mod.SupportPage,
    })),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96">Loading...</div>
    ),
  }
);

export default function Home() {
  const { user, currentPage } = useApp();

  if (!user) {
    return <LoginPage />;
  }

  // Memoize page render to avoid unnecessary re-renders
  const page = useMemo(() => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage />;
      case "chat":
        return <ChatPage />;
      case "tasks":
        return <TasksPage />;
      case "logs":
        return <OnChainLogsPage />;
      case "memory":
        return <MemoryPage />;
      case "dao":
        return <DaoPage />;
      case "workflow":
        return <WorkflowPage />;
      case "privacy":
        return <PrivacyPage />;
      case "security":
        return <SecurityPage />;
      case "docs":
        return <DocsPage />;
      case "system-logs":
        return <SystemLogsPage />;
      case "support":
        return <SupportPage />;
      default:
        return <DashboardPage />;
    }
  }, [currentPage]);

  return <DashboardLayout>{page}</DashboardLayout>;
}
