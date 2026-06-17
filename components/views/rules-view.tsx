"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { StatusBadge, SceneBadge } from "@/components/status-badges"
import { RuleEditorDialog } from "@/components/rule-editor-dialog"
import { rules as seedRules, type Rule, type RuleStatus } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  Bell,
  Cpu,
  Plus,
  Search,
  Zap,
  Clock,
  Radio,
} from "lucide-react"

const filters: { key: RuleStatus | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "enabled", label: "已启用" },
  { key: "disabled", label: "已禁用" },
  { key: "error", label: "执行异常" },
]

export function RulesView() {
  const [rules, setRules] = useState<Rule[]>(seedRules)
  const [filter, setFilter] = useState<RuleStatus | "all">("all")
  const [query, setQuery] = useState("")
  const [editorOpen, setEditorOpen] = useState(false)

  const filtered = useMemo(() => {
    return rules.filter((r) => {
      const matchFilter = filter === "all" || r.status === filter
      const matchQuery = r.name.includes(query) || r.description.includes(query)
      return matchFilter && matchQuery
    })
  }, [rules, filter, query])

  function toggle(id: string) {
    setRules((rs) =>
      rs.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "enabled" ? "disabled" : "enabled" }
          : r,
      ),
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => {
            const count = f.key === "all" ? rules.length : rules.filter((r) => r.status === f.key).length
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors",
                  filter === f.key
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {f.label}
                <span className="text-xs opacity-70">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="搜索规则..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-48 pl-8"
            />
          </div>
          <Button onClick={() => setEditorOpen(true)}>
            <Plus className="size-4" /> 新建规则
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((rule) => (
          <RuleCard key={rule.id} rule={rule} onToggle={() => toggle(rule.id)} />
        ))}
      </div>

      {filtered.length === 0 && (
        <Card className="flex flex-col items-center justify-center gap-2 py-16 text-center">
          <Radio className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">未找到匹配的规则</p>
        </Card>
      )}

      <RuleEditorDialog open={editorOpen} onOpenChange={setEditorOpen} />
    </div>
  )
}

const actionIcon = { device: Cpu, scene: Zap, notification: Bell }

function RuleCard({ rule, onToggle }: { rule: Rule; onToggle: () => void }) {
  const t = rule.trigger
  const triggerText =
    t.type === "time"
      ? `定时 · ${t.cron}`
      : t.type === "temporal"
        ? `${t.timeWindow}内 ${t.minOccurrence}次 · ${t.deviceName} ${t.property}${t.operator}${t.value}`
        : `${t.deviceName} · ${t.property} ${t.operator} ${t.value}`

  return (
    <Card className="gap-0 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold">{rule.name}</h3>
            <SceneBadge kind={rule.sceneKind} />
            <span className="text-xs text-muted-foreground">v{rule.version}</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{rule.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge status={rule.status} />
          <Switch checked={rule.status === "enabled"} onCheckedChange={onToggle} />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 rounded bg-primary/15 px-1.5 py-0.5 font-medium text-primary">
            {rule.trigger.type === "time" ? <Clock className="size-3" /> : <Zap className="size-3" />}
            触发
          </span>
          <span className="truncate text-foreground">{triggerText}</span>
        </div>
        {rule.conditionGroup.conditions.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 font-medium text-secondary-foreground">
              <Radio className="size-3" />
              {rule.conditionGroup.logic}
            </span>
            <span className="truncate text-muted-foreground">
              {rule.conditionGroup.conditions
                .map((c) => `${c.deviceName} ${c.property}${c.operator}${c.value}`)
                .join(` ${rule.conditionGroup.logic} `)}
            </span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 rounded bg-success/15 px-1.5 py-0.5 font-medium text-success">
            <ArrowRight className="size-3" />
            动作
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {rule.actions.map((a) => {
              const Icon = actionIcon[a.type]
              const label =
                a.type === "device"
                  ? `${a.target} ${a.service}${a.parameter ? " " + a.parameter : ""}`
                  : a.type === "scene"
                    ? `激活「${a.sceneName}」`
                    : `${a.channel} 通知`
              return (
                <Badge key={a.id} variant="outline" className="gap-1 font-normal">
                  <Icon className="size-3" />
                  {label}
                </Badge>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>触发 {rule.stats.runs} 次</span>
          <span className={cn(rule.stats.successRate < 90 && "text-destructive")}>
            成功率 {rule.stats.successRate}%
          </span>
          <span>P99 {rule.stats.p99}s</span>
        </div>
        <span>更新于 {rule.updatedAt}</span>
      </div>
    </Card>
  )
}
