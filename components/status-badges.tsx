import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { RuleStatus, RuleScene } from "@/lib/mock-data"

const statusConfig: Record<RuleStatus, { label: string; className: string }> = {
  enabled: { label: "已启用", className: "bg-success/15 text-success border-success/30" },
  disabled: { label: "已禁用", className: "bg-muted text-muted-foreground border-border" },
  error: { label: "执行异常", className: "bg-destructive/15 text-destructive border-destructive/30" },
}

export function StatusBadge({ status }: { status: RuleStatus }) {
  const c = statusConfig[status]
  return (
    <Badge variant="outline" className={cn("font-medium", c.className)}>
      {c.label}
    </Badge>
  )
}

const sceneConfig: Record<RuleScene, string> = {
  "device-linking": "设备联动",
  "scene-linking": "场景联动",
  scheduled: "定时任务",
  notification: "通知告警",
}

export function SceneBadge({ kind }: { kind: RuleScene }) {
  return (
    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary font-medium">
      {sceneConfig[kind]}
    </Badge>
  )
}
