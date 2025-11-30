"use client";

import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  Moon,
  Sun,
  PanelRight,
  User,
  LogOut,
  Settings,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import WalletWidget from "@/components/widgets/wallet-widget";

export function TopNav() {
  const {
    user,
    notifications,
    rightDrawerOpen,
    setRightDrawerOpen,
    setUser,
    toggleNetwork,
  } = useApp();
  const { theme, setTheme } = useTheme();

  const unreadCount = notifications.length;

  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-xl flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className={
                user.network === "testnet"
                  ? "border-chart-4 text-chart-4"
                  : "border-accent text-accent"
              }
            >
              {user.network === "testnet" ? "Testnet" : "Mainnet"}
            </Badge>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              <span className="text-sm text-muted-foreground">
                Identity Verified on Cardano
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Wallet widget (connect, balances, tokens) */}
        <div className="mr-2">
          <WalletWidget />
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative"
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={() => setRightDrawerOpen(!rightDrawerOpen)}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center"
            >
              {unreadCount}
            </motion.span>
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setRightDrawerOpen(!rightDrawerOpen)}
        >
          <PanelRight className="h-5 w-5" />
        </Button>

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">
                  {user.email || "Anonymous User"}
                </p>
                <p className="text-xs text-muted-foreground font-mono truncate">
                  {user.did.slice(0, 30)}...
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={toggleNetwork}>
                <Settings className="h-4 w-4 mr-2" />
                Switch to {user.network === "testnet" ? "Mainnet" : "Testnet"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setUser(null)}>
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
