"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react"

const logs = [
  { time: "14:22:08", rule: "高温自动制冷", result: "success", detail: "客厅空调 制冷 26°C · 1.6s", cond: "温度 28.5 > 30 ✗" },
  { time: "13:05:41", rule: "回家自动联动", result: "success", detail: "激活场景「回家模式」· 2.1s", cond: "AND 全部满足" },
  { time: "11:15:33", rule: "持续高温预警", result: "fail", detail: "短信网关超时，重试 3 次失败", cond: "5分钟内 3 次 > 35°C" },
  { time: "09:30:00", rule: "工作日早间开窗帘", result: "success", detail: "打开主卧窗帘 100% · 0.8s", cond: "Cron 命中 · 工作日" },
  { time: "08:41:12", rule: "厨房烟雾告警", result: "success", detail: "Push 通知 + 打开窗帘 · 0.9s", cond: "烟雾浓度 156 > 150 ✓" },
]

const alerts = [
  { level: "critical", title: "持续高温预警 执行成功率 75%", desc: "低于阈值 90%，短信通道连续超时", time: "5 分钟前" },
  { level: "warning", title: "动作执行吞吐接近阈值", desc: "当前 2,480/4,000 次/秒，使用率 62%", time: "23 分钟前" },
  { level: "info", title: "主卧台灯 离线", desc: "设备心跳超时，已从触发匹配中暂时移除", time: "1 小时前" },
]

const alertMeta = {
  critical: { className: "border-destructive/30 bg-destructive/10 text-destructive", icon: XCircle },
  warning: { className: "border-warning/30 bg-warning/10 text-warning", icon: AlertTriangle },
  info: { className: "border-border bg-muted/40 text-muted-foreground", icon: AlertTriangle },
}

export function MonitorView() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold">执行日志</h3>
          <p className="text-xs text-muted-foreground">完整触发链路 · 保留 30 天</p>
          <div className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>时间</TableHead>
                  <TableHead>规则</TableHead>
                  <TableHead>条件评估</TableHead>
                  <TableHead>执行结果</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((l, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{l.time}</TableCell>
                    <TableCell className="text-sm font-medium">{l.rule}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{l.cond}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {l.result === "success" ? (
                          <CheckCircle2 className="size-3.5 text-success" />
                        ) : (
                          <XCircle className="size-3.5 text-destructive" />
                        )}
                        <span className="text-xs text-muted-foreground">{l.detail}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">告警策略</h3>
          <p className="text-xs text-muted-foreground">邮件 + 钉钉 · 去重窗口 5 分钟</p>
          <div className="mt-4 flex flex-col gap-3">
            {alerts.map((a, i) => {
              const m = alertMeta[a.level as keyof typeof alertMeta]
              const Icon = m.icon
              return (
                <div key={i} className={cn("rounded-lg border p-3", m.className)}>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Icon className="size-3.5" />
                    {a.title}
                  </div>
                  <p className="mt-1 text-xs opacity-90">{a.desc}</p>
                  <p className="mt-1.5 text-[10px] opacity-70">{a.time}</p>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <LatencyCard label="P50 延迟" value="0.8s" />
        <LatencyCard label="P90 延迟" value="1.6s" />
        <LatencyCard label="P99 延迟" value="2.3s" badge="阈值 3s" />
      </div>
    </div>
  )
}

function LatencyCard({ label, value, badge }: { label: string; value: string; badge?: string }) {
  return (
    <Card className="gap-0 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        {badge && (
          <Badge variant="outline" className="font-normal text-muted-foreground">
            {badge}
          </Badge>
        )}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </Card>
  )
}
