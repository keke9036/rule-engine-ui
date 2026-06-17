"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { OverviewView } from "@/components/views/overview-view"
import { RulesView } from "@/components/views/rules-view"
import { DevicesView } from "@/components/views/devices-view"
import { ScheduledView } from "@/components/views/scheduled-view"
import { MonitorView } from "@/components/views/monitor-view"
import { type NavKey } from "@/lib/mock-data"
import { Bell, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

const pageMeta: Record<NavKey, { title: string; subtitle: string }> = {
  overview: { title: "总览", subtitle: "规则引擎运行概况与健康度" },
  rules: { title: "规则管理", subtitle: "触发条件、复合条件与动作编排" },
  devices: { title: "设备与场景", subtitle: "设备分组管理与场景联动" },
  scheduled: { title: "定时任务", subtitle: "Cron 调度、一次性与节假日策略" },
  monitor: { title: "监控告警", subtitle: "执行日志、延迟指标与告警策略" },
}

export default function Page() {
  const [active, setActive] = useState<NavKey>("overview")
  const meta = pageMeta[active]

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active={active} onNavigate={setActive} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">{meta.title}</h1>
            <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="搜索设备 / 规则..." className="w-56 pl-8" />
            </div>
            <button className="relative flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
              <Bell className="size-4" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-destructive" />
            </button>
            <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
              李
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {active === "overview" && <OverviewView />}
          {active === "rules" && <RulesView />}
          {active === "devices" && <DevicesView />}
          {active === "scheduled" && <ScheduledView />}
          {active === "monitor" && <MonitorView />}
        </main>
      </div>
    </div>
  )
}
