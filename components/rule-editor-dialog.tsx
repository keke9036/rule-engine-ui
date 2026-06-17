"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { devices, scenes, type LogicOp } from "@/lib/mock-data"
import {
  AlertTriangle,
  Bell,
  Cpu,
  Plus,
  Radio,
  Trash2,
  Wand2,
  X,
  Zap,
  CheckCircle2,
} from "lucide-react"

interface EditorCondition {
  id: string
  deviceName: string
  property: string
  operator: string
  value: string
}

interface EditorAction {
  id: string
  type: "device" | "scene" | "notification"
  execMode: "serial" | "parallel"
  target: string
  detail: string
}

const operators = [">", "<", "=", "!=", ">=", "<=", "包含"]
const triggerTypes = [
  { value: "device-state", label: "设备状态触发" },
  { value: "time", label: "定时触发 (Cron)" },
  { value: "user-behavior", label: "用户行为触发" },
  { value: "temporal", label: "时间窗口触发" },
]

let idc = 100
const nid = () => `e-${idc++}`

export function RuleEditorDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const [name, setName] = useState("")
  const [triggerType, setTriggerType] = useState("device-state")
  const [triggerDevice, setTriggerDevice] = useState("客厅温湿度传感器")
  const [triggerProp, setTriggerProp] = useState("温度")
  const [triggerOp, setTriggerOp] = useState(">")
  const [triggerVal, setTriggerVal] = useState("30")
  const [triggerCron, setTriggerCron] = useState("0 8 * * *")

  const [logic, setLogic] = useState<LogicOp>("AND")
  const [conditions, setConditions] = useState<EditorCondition[]>([
    { id: nid(), deviceName: "客厅空调", property: "开关", operator: "=", value: "关" },
  ])
  const [actions, setActions] = useState<EditorAction[]>([
    { id: nid(), type: "device", execMode: "serial", target: "客厅空调", detail: "制冷 26°C" },
  ])

  // 模拟校验结果（环路检测 + 冲突校验）
  const [validation, setValidation] = useState<
    | { state: "idle" }
    | { state: "ok" }
    | { state: "error"; type: "loop" | "conflict"; messages: string[] }
  >({ state: "idle" })

  function addCondition() {
    setConditions((c) => [
      ...c,
      { id: nid(), deviceName: devices[0].name, property: devices[0].schema[0].property, operator: ">", value: "" },
    ])
  }
  function updateCondition(id: string, patch: Partial<EditorCondition>) {
    setConditions((c) => c.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  }
  function removeCondition(id: string) {
    setConditions((c) => c.filter((x) => x.id !== id))
  }

  function addAction(type: EditorAction["type"]) {
    const presets: Record<EditorAction["type"], EditorAction> = {
      device: { id: nid(), type: "device", execMode: "serial", target: devices[0].name, detail: "" },
      scene: { id: nid(), type: "scene", execMode: "serial", target: scenes[0].name, detail: "" },
      notification: { id: nid(), type: "notification", execMode: "parallel", target: "push", detail: "" },
    }
    setActions((a) => [...a, presets[type]])
  }
  function updateAction(id: string, patch: Partial<EditorAction>) {
    setActions((a) => a.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  }
  function removeAction(id: string) {
    setActions((a) => a.filter((x) => x.id !== id))
  }

  // 模拟服务端校验：演示冲突/环路检测提示
  function runValidation() {
    // 矛盾设备条件：同一设备同一属性出现矛盾区间
    const byKey = new Map<string, EditorCondition[]>()
    conditions.forEach((c) => {
      const k = `${c.deviceName}-${c.property}`
      byKey.set(k, [...(byKey.get(k) ?? []), c])
    })
    for (const [, group] of byKey) {
      if (logic === "AND" && group.length >= 2) {
        const hasGt = group.find((g) => g.operator === ">")
        const hasLt = group.find((g) => g.operator === "<")
        if (hasGt && hasLt && Number(hasGt.value) >= Number(hasLt.value)) {
          setValidation({
            state: "error",
            type: "conflict",
            messages: [
              `矛盾设备条件：${group[0].deviceName} · ${group[0].property} 同时要求 > ${hasGt.value} 且 < ${hasLt.value}，区间交集为空，规则永远无法触发。`,
            ],
          })
          return
        }
      }
    }
    // 环路检测演示：动作控制了触发源设备
    const loop = actions.find(
      (a) => a.type === "device" && a.target === triggerDevice && triggerType === "device-state",
    )
    if (loop) {
      setValidation({
        state: "error",
        type: "loop",
        messages: [
          `检测到规则自环：执行动作控制了触发源设备「${triggerDevice}」，将触发自身形成无限循环 (R→R)。`,
          "请修改触发条件或执行动作以打破环路。",
        ],
      })
      return
    }
    setValidation({ state: "ok" })
  }

  const triggerDeviceObj = devices.find((d) => d.name === triggerDevice)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-border px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Wand2 className="size-4 text-primary" />
            新建规则
          </DialogTitle>
          <DialogDescription>
            通过表单配置触发条件、复合条件与动作序列，提交时自动执行冲突校验与环路检测
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="flex flex-col gap-6 px-6 py-5">
            {/* 基本信息 */}
            <section className="flex flex-col gap-3">
              <Label htmlFor="rule-name">规则名称</Label>
              <Input
                id="rule-name"
                placeholder="例如：高温自动制冷"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </section>

            {/* 触发条件 */}
            <SectionTitle icon={Zap} step="1" title="触发条件" desc="规则何时被激活，至少一个" />
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="触发类型">
                  <Select value={triggerType} onValueChange={setTriggerType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {triggerTypes.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                {triggerType === "time" ? (
                  <Field label="Cron 表达式">
                    <Input value={triggerCron} onChange={(e) => setTriggerCron(e.target.value)} className="font-mono" />
                  </Field>
                ) : (
                  <Field label="触发设备">
                    <Select value={triggerDevice} onValueChange={setTriggerDevice}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {devices.map((d) => (
                          <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </div>

              {triggerType !== "time" && (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Field label="属性">
                    <Select value={triggerProp} onValueChange={setTriggerProp}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(triggerDeviceObj?.schema ?? []).map((s) => (
                          <SelectItem key={s.property} value={s.property}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="运算符">
                    <Select value={triggerOp} onValueChange={setTriggerOp}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {operators.map((o) => (
                          <SelectItem key={o} value={o}>{o}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="目标值">
                    <Input value={triggerVal} onChange={(e) => setTriggerVal(e.target.value)} />
                  </Field>
                </div>
              )}
              {triggerType === "temporal" && (
                <p className="mt-3 text-xs text-muted-foreground">
                  时间窗口触发：在指定窗口内事件达到阈值次数时触发（如 5 分钟内 3 次）
                </p>
              )}
            </div>

            {/* 复合条件 */}
            <SectionTitle icon={Radio} step="2" title="复合条件" desc="触发后进一步校验的附加条件" />
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="text-xs text-muted-foreground">条件组合逻辑</span>
                <div className="flex rounded-md border border-border p-0.5">
                  {(["AND", "OR", "NOT"] as LogicOp[]).map((l) => (
                    <button
                      key={l}
                      onClick={() => setLogic(l)}
                      className={cn(
                        "rounded px-3 py-1 text-xs font-medium transition-colors",
                        logic === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {conditions.map((c, i) => {
                  const devObj = devices.find((d) => d.name === c.deviceName)
                  return (
                    <div key={c.id} className="flex flex-col gap-2">
                      {i > 0 && (
                        <Badge variant="outline" className="w-fit border-primary/30 bg-primary/10 text-primary">
                          {logic}
                        </Badge>
                      )}
                      <div className="flex items-center gap-2">
                        <div className="grid flex-1 gap-2 sm:grid-cols-4">
                          <Select value={c.deviceName} onValueChange={(v) => updateCondition(c.id, { deviceName: v, property: devices.find((d) => d.name === v)?.schema[0].property ?? "" })}>
                            <SelectTrigger className="sm:col-span-2"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {devices.map((d) => (
                                <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select value={c.property} onValueChange={(v) => updateCondition(c.id, { property: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {(devObj?.schema ?? []).map((s) => (
                                <SelectItem key={s.property} value={s.property}>{s.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex gap-2">
                            <Select value={c.operator} onValueChange={(v) => updateCondition(c.id, { operator: v })}>
                              <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {operators.map((o) => (
                                  <SelectItem key={o} value={o}>{o}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input value={c.value} onChange={(e) => updateCondition(c.id, { value: e.target.value })} placeholder="值" />
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground" onClick={() => removeCondition(c.id)}>
                          <X className="size-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <Button variant="outline" size="sm" className="mt-3" onClick={addCondition}>
                <Plus className="size-4" /> 添加条件
              </Button>
            </div>

            {/* 动作序列 */}
            <SectionTitle icon={Cpu} step="3" title="执行动作" desc="支持串行/并行，1~10 个动作" />
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex flex-col gap-2">
                {actions.map((a) => (
                  <ActionRow
                    key={a.id}
                    action={a}
                    onUpdate={(patch) => updateAction(a.id, patch)}
                    onRemove={() => removeAction(a.id)}
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => addAction("device")}>
                  <Cpu className="size-4" /> 设备控制
                </Button>
                <Button variant="outline" size="sm" onClick={() => addAction("scene")}>
                  <Zap className="size-4" /> 场景激活
                </Button>
                <Button variant="outline" size="sm" onClick={() => addAction("notification")}>
                  <Bell className="size-4" /> 通知发送
                </Button>
              </div>
            </div>

            {/* 校验结果 */}
            {validation.state === "error" && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertTriangle className="size-4" />
                  {validation.type === "loop" ? "环路检测未通过" : "组合条件冲突校验未通过"}
                </div>
                <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-xs text-destructive/90">
                  {validation.messages.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
            {validation.state === "ok" && (
              <div className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 p-4 text-sm font-medium text-success">
                <CheckCircle2 className="size-4" />
                校验通过：格式 / 语义 / 设备兼容性 / 冲突 / 环路检测均无异常
              </div>
            )}
          </div>
        </ScrollArea>

        <Separator />
        <DialogFooter className="px-6 py-4">
          <Button variant="ghost" onClick={runValidation}>
            校验规则
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={() => onOpenChange(false)}>保存并启用</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ActionRow({
  action,
  onUpdate,
  onRemove,
}: {
  action: EditorAction
  onUpdate: (patch: Partial<EditorAction>) => void
  onRemove: () => void
}) {
  const typeMeta = {
    device: { icon: Cpu, label: "设备控制" },
    scene: { icon: Zap, label: "场景激活" },
    notification: { icon: Bell, label: "通知发送" },
  }[action.type]
  const Icon = typeMeta.icon

  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-card p-2.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <div className="grid flex-1 gap-2 sm:grid-cols-3">
        {action.type === "device" && (
          <Select value={action.target} onValueChange={(v) => onUpdate({ target: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {devices.map((d) => (
                <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {action.type === "scene" && (
          <Select value={action.target} onValueChange={(v) => onUpdate({ target: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {scenes.map((s) => (
                <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {action.type === "notification" && (
          <Select value={action.target} onValueChange={(v) => onUpdate({ target: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="push">Push 推送</SelectItem>
              <SelectItem value="app">App 内消息</SelectItem>
              <SelectItem value="sms">短信</SelectItem>
              <SelectItem value="email">邮件</SelectItem>
            </SelectContent>
          </Select>
        )}
        <Input
          className="sm:col-span-2"
          placeholder={action.type === "notification" ? "通知内容" : "服务 / 参数，如：制冷 26°C"}
          value={action.detail}
          onChange={(e) => onUpdate({ detail: e.target.value })}
        />
      </div>
      <div className="flex shrink-0 rounded-md border border-border p-0.5">
        {(["serial", "parallel"] as const).map((m) => (
          <button
            key={m}
            onClick={() => onUpdate({ execMode: m })}
            className={cn(
              "rounded px-2 py-1 text-xs transition-colors",
              action.execMode === m ? "bg-secondary text-secondary-foreground" : "text-muted-foreground",
            )}
          >
            {m === "serial" ? "串行" : "并行"}
          </button>
        ))}
      </div>
      <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground" onClick={onRemove}>
        <Trash2 className="size-4" />
      </Button>
    </div>
  )
}

function SectionTitle({
  icon: Icon,
  step,
  title,
  desc,
}: {
  icon: React.ElementType
  step: string
  title: string
  desc: string
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
        {step}
      </div>
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-foreground" />
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">· {desc}</span>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}
