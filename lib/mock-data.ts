// IoT 规则引擎 - 模拟数据与领域类型定义

export type DeviceStatus = "online" | "offline"

export interface Device {
  id: string
  name: string
  type: string
  groupId: string
  status: DeviceStatus
  // 物模型属性当前值
  properties: Record<string, string | number | boolean>
  // 物模型支持的属性定义
  schema: { property: string; label: string; unit?: string; kind: "number" | "enum" | "bool" }[]
}

export interface DeviceGroup {
  id: string
  name: string
  room: string
}

export interface Scene {
  id: string
  name: string
  description: string
  published: boolean
  deviceCount: number
  actions: { deviceName: string; setting: string }[]
}

// ---- 规则模型 ----

export type TriggerType = "device-state" | "time" | "user-behavior" | "temporal"
export type Operator = ">" | "<" | "=" | "!=" | ">=" | "<=" | "包含"
export type LogicOp = "AND" | "OR" | "NOT"

export interface Trigger {
  id: string
  type: TriggerType
  // device-state
  deviceName?: string
  property?: string
  operator?: Operator
  value?: string
  // time
  cron?: string
  timezone?: string
  // temporal
  timeWindow?: string
  minOccurrence?: number
  // user-behavior
  eventType?: string
}

export interface Condition {
  id: string
  deviceName: string
  property: string
  operator: Operator
  value: string
}

export interface ConditionGroup {
  logic: LogicOp
  conditions: Condition[]
}

export type ActionType = "device" | "scene" | "notification"

export interface Action {
  id: string
  type: ActionType
  execMode: "serial" | "parallel"
  delay?: number
  // device
  target?: string
  service?: string
  parameter?: string
  // scene
  sceneName?: string
  // notification
  channel?: "push" | "app" | "email" | "sms"
  message?: string
}

export type RuleStatus = "enabled" | "disabled" | "error"
export type RuleScene = "device-linking" | "scene-linking" | "scheduled" | "notification"

export interface Rule {
  id: string
  name: string
  description: string
  status: RuleStatus
  sceneKind: RuleScene
  version: number
  updatedAt: string
  trigger: Trigger
  conditionGroup: ConditionGroup
  actions: Action[]
  // 监控统计
  stats: { runs: number; successRate: number; p99: number }
}

export interface ScheduledTask {
  id: string
  name: string
  kind: "repeat" | "once" | "relative"
  cron?: string
  onceAt?: string
  relative?: string
  timezone: string
  holidayPolicy: "workday" | "holiday" | "skip-holiday" | "always"
  enabled: boolean
  nextRun: string
  actionSummary: string
}

// ---- 数据 ----

export const deviceGroups: DeviceGroup[] = [
  { id: "g-living", name: "客厅设备", room: "客厅" },
  { id: "g-bedroom", name: "主卧设备", room: "主卧" },
  { id: "g-kitchen", name: "厨房设备", room: "厨房" },
  { id: "g-security", name: "安防设备", room: "全屋" },
]

export const devices: Device[] = [
  {
    id: "d-1", name: "客厅空调", type: "空调", groupId: "g-living", status: "online",
    properties: { 温度: 26, 开关: "开", 模式: "制冷" },
    schema: [
      { property: "温度", label: "温度", unit: "°C", kind: "number" },
      { property: "开关", label: "开关", kind: "enum" },
      { property: "模式", label: "运行模式", kind: "enum" },
    ],
  },
  {
    id: "d-2", name: "客厅主灯", type: "灯", groupId: "g-living", status: "online",
    properties: { 亮度: 80, 开关: "开", 色温: 4000 },
    schema: [
      { property: "亮度", label: "亮度", unit: "%", kind: "number" },
      { property: "开关", label: "开关", kind: "enum" },
      { property: "色温", label: "色温", unit: "K", kind: "number" },
    ],
  },
  {
    id: "d-3", name: "客厅温湿度传感器", type: "传感器", groupId: "g-living", status: "online",
    properties: { 温度: 28.5, 湿度: 55 },
    schema: [
      { property: "温度", label: "温度", unit: "°C", kind: "number" },
      { property: "湿度", label: "湿度", unit: "%", kind: "number" },
    ],
  },
  {
    id: "d-4", name: "主卧窗帘", type: "窗帘", groupId: "g-bedroom", status: "online",
    properties: { 开合度: 100, 状态: "打开" },
    schema: [
      { property: "开合度", label: "开合度", unit: "%", kind: "number" },
      { property: "状态", label: "状态", kind: "enum" },
    ],
  },
  {
    id: "d-5", name: "主卧台灯", type: "灯", groupId: "g-bedroom", status: "offline",
    properties: { 亮度: 0, 开关: "关" },
    schema: [
      { property: "亮度", label: "亮度", unit: "%", kind: "number" },
      { property: "开关", label: "开关", kind: "enum" },
    ],
  },
  {
    id: "d-6", name: "厨房烟雾报警器", type: "传感器", groupId: "g-kitchen", status: "online",
    properties: { 烟雾浓度: 12, 报警: "正常" },
    schema: [
      { property: "烟雾浓度", label: "烟雾浓度", unit: "ppm", kind: "number" },
      { property: "报警", label: "报警状态", kind: "enum" },
    ],
  },
  {
    id: "d-7", name: "大门门磁", type: "门窗传感器", groupId: "g-security", status: "online",
    properties: { 状态: "关闭" },
    schema: [{ property: "状态", label: "门窗状态", kind: "enum" }],
  },
  {
    id: "d-8", name: "玄关人体传感器", type: "传感器", groupId: "g-security", status: "online",
    properties: { 有人: "无", 光照: 120 },
    schema: [
      { property: "有人", label: "人体感应", kind: "bool" },
      { property: "光照", label: "光照强度", unit: "lux", kind: "number" },
    ],
  },
]

export const scenes: Scene[] = [
  {
    id: "s-1", name: "回家模式", description: "开启客厅灯光与空调，打开窗帘", published: true, deviceCount: 4,
    actions: [
      { deviceName: "客厅主灯", setting: "开 · 亮度 80%" },
      { deviceName: "客厅空调", setting: "开 · 制冷 26°C" },
      { deviceName: "主卧窗帘", setting: "打开 100%" },
    ],
  },
  {
    id: "s-2", name: "离家模式", description: "关闭全部灯光电器，启动安防布防", published: true, deviceCount: 6,
    actions: [
      { deviceName: "客厅主灯", setting: "关" },
      { deviceName: "客厅空调", setting: "关" },
      { deviceName: "安防设备", setting: "布防" },
    ],
  },
  {
    id: "s-3", name: "观影模式", description: "调暗灯光，关闭窗帘营造氛围", published: true, deviceCount: 3,
    actions: [
      { deviceName: "客厅主灯", setting: "开 · 亮度 15%" },
      { deviceName: "主卧窗帘", setting: "关闭" },
    ],
  },
  {
    id: "s-4", name: "睡眠模式", description: "关闭主要照明，空调切换至睡眠风", published: false, deviceCount: 5,
    actions: [
      { deviceName: "客厅主灯", setting: "关" },
      { deviceName: "客厅空调", setting: "睡眠 28°C" },
    ],
  },
]

export const rules: Rule[] = [
  {
    id: "r-1", name: "高温自动制冷", description: "客厅温度超过 30°C 时自动开启空调制冷",
    status: "enabled", sceneKind: "device-linking", version: 4, updatedAt: "2026-06-15 14:22",
    trigger: { id: "t1", type: "device-state", deviceName: "客厅温湿度传感器", property: "温度", operator: ">", value: "30" },
    conditionGroup: {
      logic: "AND",
      conditions: [{ id: "c1", deviceName: "客厅空调", property: "开关", operator: "=", value: "关" }],
    },
    actions: [
      { id: "a1", type: "device", execMode: "serial", target: "客厅空调", service: "设置制冷", parameter: "26°C" },
    ],
    stats: { runs: 128, successRate: 99.2, p99: 1.8 },
  },
  {
    id: "r-2", name: "回家自动联动", description: "玄关检测到人且大门开启，激活回家场景",
    status: "enabled", sceneKind: "scene-linking", version: 2, updatedAt: "2026-06-14 19:03",
    trigger: { id: "t2", type: "device-state", deviceName: "玄关人体传感器", property: "有人", operator: "=", value: "有" },
    conditionGroup: {
      logic: "AND",
      conditions: [
        { id: "c2", deviceName: "大门门磁", property: "状态", operator: "=", value: "打开" },
        { id: "c3", deviceName: "玄关人体传感器", property: "光照", operator: "<", value: "200" },
      ],
    },
    actions: [{ id: "a2", type: "scene", execMode: "serial", sceneName: "回家模式" }],
    stats: { runs: 86, successRate: 100, p99: 2.4 },
  },
  {
    id: "r-3", name: "厨房烟雾告警", description: "烟雾浓度异常时推送通知并打开窗帘排烟",
    status: "enabled", sceneKind: "notification", version: 1, updatedAt: "2026-06-10 08:41",
    trigger: { id: "t3", type: "device-state", deviceName: "厨房烟雾报警器", property: "烟雾浓度", operator: ">", value: "150" },
    conditionGroup: { logic: "AND", conditions: [] },
    actions: [
      { id: "a3", type: "notification", execMode: "parallel", channel: "push", message: "厨房检测到烟雾，请立即确认！" },
      { id: "a4", type: "device", execMode: "parallel", target: "主卧窗帘", service: "打开", parameter: "100%" },
    ],
    stats: { runs: 3, successRate: 100, p99: 0.9 },
  },
  {
    id: "r-4", name: "每晚定时关灯", description: "每天 23:30 关闭全屋灯光",
    status: "disabled", sceneKind: "scheduled", version: 6, updatedAt: "2026-06-01 23:30",
    trigger: { id: "t4", type: "time", cron: "30 23 * * *", timezone: "Asia/Shanghai" },
    conditionGroup: { logic: "AND", conditions: [] },
    actions: [
      { id: "a5", type: "device", execMode: "serial", target: "客厅主灯", service: "关闭" },
      { id: "a6", type: "device", execMode: "serial", delay: 2, target: "主卧台灯", service: "关闭" },
    ],
    stats: { runs: 210, successRate: 98.1, p99: 1.2 },
  },
  {
    id: "r-5", name: "持续高温预警", description: "5 分钟内温度 3 次超过 35°C 时发送告警",
    status: "error", sceneKind: "notification", version: 3, updatedAt: "2026-06-16 11:15",
    trigger: { id: "t5", type: "temporal", timeWindow: "5 分钟", minOccurrence: 3, property: "温度", operator: ">", value: "35", deviceName: "客厅温湿度传感器" },
    conditionGroup: { logic: "AND", conditions: [] },
    actions: [
      { id: "a7", type: "notification", execMode: "serial", channel: "sms", message: "客厅持续高温，请检查制冷设备" },
    ],
    stats: { runs: 12, successRate: 75.0, p99: 4.6 },
  },
]

export const scheduledTasks: ScheduledTask[] = [
  {
    id: "st-1", name: "工作日早间开窗帘", kind: "repeat", cron: "0 7 * * 1-5", timezone: "Asia/Shanghai",
    holidayPolicy: "workday", enabled: true, nextRun: "明天 07:00", actionSummary: "打开主卧窗帘",
  },
  {
    id: "st-2", name: "每晚定时关灯", kind: "repeat", cron: "30 23 * * *", timezone: "Asia/Shanghai",
    holidayPolicy: "always", enabled: false, nextRun: "今晚 23:30", actionSummary: "关闭全屋灯光",
  },
  {
    id: "st-3", name: "节假日全天巡检", kind: "repeat", cron: "0 */2 * * *", timezone: "Asia/Shanghai",
    holidayPolicy: "holiday", enabled: true, nextRun: "节假日 每2小时", actionSummary: "安防设备状态巡检",
  },
  {
    id: "st-4", name: "国庆出行布防", kind: "once", onceAt: "2026-10-01 08:00", timezone: "Asia/Shanghai",
    holidayPolicy: "always", enabled: true, nextRun: "2026-10-01 08:00", actionSummary: "激活离家模式",
  },
  {
    id: "st-5", name: "门磁触发延时关灯", kind: "relative", relative: "事件后 5 分钟", timezone: "Asia/Shanghai",
    holidayPolicy: "always", enabled: true, nextRun: "事件触发后", actionSummary: "关闭玄关灯",
  },
]

// 监控概览指标
export const overviewStats = {
  totalRules: rules.length,
  enabledRules: rules.filter((r) => r.status === "enabled").length,
  onlineDevices: devices.filter((d) => d.status === "online").length,
  totalDevices: devices.length,
  successRate: 96.8,
  avgLatencyP99: 2.3,
  evalThroughput: 8420,
  triggersToday: 1247,
}

export const navItems = [
  { key: "overview", label: "总览", icon: "LayoutDashboard" },
  { key: "rules", label: "规则管理", icon: "Workflow" },
  { key: "devices", label: "设备与场景", icon: "Cpu" },
  { key: "scheduled", label: "定时任务", icon: "Clock" },
  { key: "monitor", label: "监控告警", icon: "Activity" },
] as const

export type NavKey = (typeof navItems)[number]["key"]
