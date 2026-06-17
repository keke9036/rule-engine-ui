"use client"

import { Card } from "@/components/ui/card"
import { StatusBadge, SceneBadge } from "@/components/status-badges"
import { overviewStats, rules } from "@/lib/mock-data"
import {
  Activity,
  Cpu,
  TrendingUp,
  Workflow,
  Zap,
  ArrowUpRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

const metrics = [
  {
    label: "活跃规则",
    value: `${overviewStats.enabledRules}/${overviewStats.totalRules}`,
    hint: "启用中 / 总规则数",
    icon: Workflow,
  },
  {
    label: "在线设备",
    value: `${overviewStats.onlineDevices}/${overviewStats.totalDevices}`,
    hint: "在线 / 已接入",
    icon: Cpu,
  },
  {
    label: "今日触发",
    value: overviewStats.triggersToday.toLocaleString(),
    hint: "规则触发次数",
    icon: Zap,
  },
  {
    label: "执行成功率",
    value: `${overviewStats.successRate}%`,
    hint: `P99 延迟 ${overviewStats.avgLatencyP99}s`,
    icon: TrendingUp,
  },
]

// 模拟近 7 日触发趋势
const trend = [620, 880, 740, 1020, 960, 1180, 1247]
const maxTrend = Math.max(...trend)

export function OverviewView() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label} className="gap-0 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{m.label}</span>
              <m.icon className="size-4 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight">{m.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{m.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">近 7 日触发趋势</h3>
              <p className="text-xs text-muted-foreground">规则评估吞吐 {overviewStats.evalThroughput.toLocaleString()} 次/秒</p>
            </div>
            <span className="flex items-center gap-1 text-xs text-success">
              <ArrowUpRight className="size-3.5" /> 12.4%
            </span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-3">
            {trend.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                  style={{ height: `${(v / maxTrend) * 100}%` }}
                />
                <span className="text-[10px] text-muted-foreground">D{i + 1}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">引擎健康度</h3>
          <div className="mt-4 flex flex-col gap-4">
            <HealthBar label="规则评估吞吐" value={84} caption="8,420 / 10,000 次/秒" />
            <HealthBar label="动作执行吞吐" value={62} caption="2,480 / 4,000 次/秒" tone="warning" />
            <HealthBar label="内存占用" value={71} caption="34GB / 48GB" />
            <HealthBar label="CPU 占用" value={58} caption="14 / 24 核" tone="success" />
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold">最近规则活动</h3>
        <div className="mt-4 flex flex-col divide-y divide-border">
          {rules.slice(0, 5).map((r) => (
            <div key={r.id} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">{r.name}</span>
                  <SceneBadge kind={r.sceneKind} />
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.description}</p>
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium">{r.stats.successRate}%</p>
                <p className="text-xs text-muted-foreground">成功率</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function HealthBar({
  label,
  value,
  caption,
  tone = "primary",
}: {
  label: string
  value: number
  caption: string
  tone?: "primary" | "success" | "warning"
}) {
  const colorMap = {
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
  }
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{caption}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", colorMap[tone])} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
