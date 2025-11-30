"use client";

import React from "react";
import { useApp } from "@/lib/store";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";
import { RightDrawer } from "./right-drawer";
import { NotificationToasts } from "@/components/ui/notification-toasts";
import type { ReactNode } from "react";

export const DashboardLayout = React.memo(function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { sidebarOpen } = useApp();

  const marginLeft = sidebarOpen ? 260 : 72;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div
        className="flex flex-col min-h-screen transition-all duration-300"
        style={{ marginLeft: `${marginLeft}px` }}
      >
        <TopNav />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
      <RightDrawer />
      <NotificationToasts />
    </div>
  );
});
