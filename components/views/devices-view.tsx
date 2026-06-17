"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  devices,
  deviceGroups,
  scenes,
  type Device,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import {
  AirVent,
  Cpu,
  DoorClosed,
  Lightbulb,
  Play,
  Radio,
  Thermometer,
  Wind,
  Layers,
} from "lucide-react"

const deviceIcon: Record<string, React.ElementType> = {
  空调: AirVent,
  灯: Lightbulb,
  传感器: Thermometer,
  窗帘: Wind,
  门窗传感器: DoorClosed,
}

export function DevicesView() {
  return (
    <Tabs defaultValue="devices" className="flex flex-col gap-5">
      <TabsList>
        <TabsTrigger value="devices">
          <Cpu className="size-4" /> 设备分组
        </TabsTrigger>
        <TabsTrigger value="scenes">
          <Layers className="size-4" /> 场景联动
        </TabsTrigger>
      </TabsList>

      <TabsContent value="devices" className="flex flex-col gap-6">
        {deviceGroups.map((group) => {
          const groupDevices = devices.filter((d) => d.groupId === group.id)
          if (groupDevices.length === 0) return null
          return (
            <section key={group.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">{group.name}</h3>
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {group.room} · {groupDevices.length} 台
                </Badge>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groupDevices.map((d) => (
                  <DeviceCard key={d.id} device={d} />
                ))}
              </div>
            </section>
          )
        })}
      </TabsContent>

      <TabsContent value="scenes" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {scenes.map((s) => (
          <SceneCard key={s.id} scene={s} />
        ))}
      </TabsContent>
    </Tabs>
  )
}

function DeviceCard({ device }: { device: Device }) {
  const Icon = deviceIcon[device.type] ?? Cpu
  const online = device.status === "online"
  return (
    <Card className="gap-0 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-lg",
              online ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
            )}
          >
            <Icon className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium">{device.name}</p>
            <p className="text-xs text-muted-foreground">{device.type}</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-xs">
          <span className={cn("size-2 rounded-full", online ? "bg-success" : "bg-muted-foreground")} />
          <span className={online ? "text-success" : "text-muted-foreground"}>
            {online ? "在线" : "离线"}
          </span>
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {device.schema.map((s) => (
          <div key={s.property} className="rounded-md border border-border bg-muted/30 px-2.5 py-1.5">
            <span className="text-xs text-muted-foreground">{s.label}</span>
            <span className="ml-1.5 text-xs font-medium text-foreground">
              {String(device.properties[s.property])}
              {s.unit ?? ""}
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}

function SceneCard({ scene }: { scene: (typeof scenes)[number] }) {
  const [running, setRunning] = useState(false)
  return (
    <Card className="gap-0 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">{scene.name}</h3>
            <Badge
              variant="outline"
              className={cn(
                "font-normal",
                scene.published
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-border text-muted-foreground",
              )}
            >
              {scene.published ? "已发布" : "未发布"}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{scene.description}</p>
        </div>
        <Button
          size="sm"
          variant={running ? "secondary" : "default"}
          onClick={() => {
            setRunning(true)
            setTimeout(() => setRunning(false), 1500)
          }}
        >
          <Play className="size-3.5" />
          {running ? "激活中" : "激活"}
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        {scene.actions.map((a, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <Radio className="size-3 text-primary" />
            <span className="text-foreground">{a.deviceName}</span>
            <span className="text-muted-foreground">→ {a.setting}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Layers className="size-3.5" />
        包含 {scene.deviceCount} 台设备 · 原子操作
      </div>
    </Card>
  )
}
