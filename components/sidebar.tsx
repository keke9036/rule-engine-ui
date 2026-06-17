"use client"

import { cn } from "@/lib/utils"
import { navItems, type NavKey, overviewStats } from "@/lib/mock-data"
import {
  Activity,
  Clock,
  Cpu,
  LayoutDashboard,
  Workflow,
  Zap,
  CircleDot,
} from "lucide-react"

const iconMap = {
  LayoutDashboard,
  Workflow,
  Cpu,
  Clock,
  Activity,
}

export function Sidebar({
  active,
  onNavigate,
}: {
  active: NavKey
  onNavigate: (key: NavKey) => void
}) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Zap className="size-5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-sidebar-foreground">规则引擎</p>
          <p className="text-xs text-muted-foreground">IoT Rule Engine</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon]
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="size-4.5" />
              {item.label}
              {isActive && (
                <span className="ml-auto h-4 w-0.5 rounded-full bg-primary" aria-hidden />
              )}
            </button>
          )
        })}
      </nav>

      <div className="mx-3 mb-4 rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CircleDot className="size-3.5 text-success" />
          引擎运行状态
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-lg font-semibold text-sidebar-foreground">
            {overviewStats.evalThroughput.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">次评估/秒</span>
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          成功率 {overviewStats.successRate}% · P99 {overviewStats.avgLatencyP99}s
        </div>
      </div>
    </aside>
  )
}
