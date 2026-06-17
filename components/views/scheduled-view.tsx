"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { scheduledTasks as seed, type ScheduledTask } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { CalendarClock, Clock, Repeat, Timer } from "lucide-react"

const kindMeta = {
  repeat: { label: "重复定时", icon: Repeat },
  once: { label: "一次性", icon: CalendarClock },
  relative: { label: "相对时间", icon: Timer },
}

const holidayMeta: Record<ScheduledTask["holidayPolicy"], { label: string; className: string }> = {
  workday: { label: "仅工作日", className: "border-primary/30 bg-primary/10 text-primary" },
  holiday: { label: "仅节假日", className: "border-warning/30 bg-warning/10 text-warning" },
  "skip-holiday": { label: "跳过节假日", className: "border-border text-muted-foreground" },
  always: { label: "始终执行", className: "border-success/30 bg-success/10 text-success" },
}

export function ScheduledView() {
  const [tasks, setTasks] = useState<ScheduledTask[]>(seed)

  function toggle(id: string) {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)))
  }

  const active = tasks.filter((t) => t.enabled).length

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-row items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Clock className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium">活跃定时任务</p>
            <p className="text-xs text-muted-foreground">
              {active} / {tasks.length} 启用中 · 单用户上限 50 条
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold">{active}</p>
          <p className="text-xs text-muted-foreground">调度精度 ±30 秒</p>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {tasks.map((task) => {
          const Icon = kindMeta[task.kind].icon
          const holiday = holidayMeta[task.holidayPolicy]
          return (
            <Card key={task.id} className="gap-0 p-4">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    task.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{task.name}</p>
                    <Badge variant="outline" className="font-normal text-muted-foreground">
                      {kindMeta[task.kind].label}
                    </Badge>
                    <Badge variant="outline" className={cn("font-normal", holiday.className)}>
                      {holiday.label}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-mono text-foreground">
                      {task.cron ?? task.onceAt ?? task.relative}
                    </span>
                    <span>·</span>
                    <span>{task.timezone}</span>
                    <span>·</span>
                    <span>动作：{task.actionSummary}</span>
                  </div>
                </div>

                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-xs text-muted-foreground">下次执行</p>
                  <p className="text-sm font-medium">{task.nextRun}</p>
                </div>

                <Switch
                  className="shrink-0"
                  checked={task.enabled}
                  onCheckedChange={() => toggle(task.id)}
                />
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
