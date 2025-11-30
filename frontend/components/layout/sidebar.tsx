"use client"

import { cn } from "@/lib/utils"
import { useApp } from "@/lib/store"
import {
  LayoutDashboard,
  MessageSquare,
  ListTodo,
  FileText,
  Brain,
  Vote,
  GitBranch,
  Shield,
  Lock,
  BookOpen,
  ScrollText,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Hexagon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "chat", label: "AI Chat", icon: MessageSquare },
  { id: "tasks", label: "Tasks", icon: ListTodo },
  { id: "logs", label: "On-Chain Logs", icon: FileText },
  { id: "memory", label: "Agent Memory", icon: Brain },
  { id: "dao", label: "DAO Automation", icon: Vote },
  { id: "workflow", label: "Workflow Builder", icon: GitBranch },
  { id: "privacy", label: "Privacy (ZK)", icon: Shield },
  { id: "security", label: "Security", icon: Lock },
  { id: "docs", label: "Documentation", icon: BookOpen },
  { id: "system-logs", label: "Logs", icon: ScrollText },
  { id: "support", label: "Support", icon: HelpCircle },
]

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, currentPage, setCurrentPage } = useApp()

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 260 : 72 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border flex flex-col"
    >
      <div className="flex items-center gap-3 p-4 border-b border-sidebar-border">
        <div className="relative flex-shrink-0">
          <Hexagon className="h-9 w-9 text-primary" fill="currentColor" fillOpacity={0.2} />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">M</span>
          </div>
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <span className="font-semibold text-foreground">Masumi AI</span>
              <span className="text-xs text-muted-foreground">Cardano Agent</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.id
            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentPage(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                    "hover:bg-sidebar-accent",
                    isActive && "bg-sidebar-accent text-primary",
                  )}
                >
                  <Icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className={cn("text-sm", isActive ? "text-foreground font-medium" : "text-muted-foreground")}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-2 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-full justify-center"
        >
          {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
    </motion.aside>
  )
}
