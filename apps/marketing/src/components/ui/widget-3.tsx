"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Button1 from "@/components/button-1";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export interface SalesDataPoint {
  day: string;
  food: number;
  drink: number;
  grocery: number;
  shopping: number;
}

export interface SalesChannel {
  key: keyof Omit<SalesDataPoint, "day">;
  label: string;
  color: string;
}

export interface SalesBreakdownWidgetProps {
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  data?: SalesDataPoint[];
  channels?: SalesChannel[];
  onActionClick?: () => void;
}

const defaultData: SalesDataPoint[] = [
  { day: "Mon", food: 42, drink: 26, grocery: 14, shopping: 12 },
  { day: "Tue", food: 35, drink: 19, grocery: 18, shopping: 9 },
  { day: "Wed", food: 61, drink: 34, grocery: 24, shopping: 18 },
  { day: "Thu", food: 38, drink: 22, grocery: 15, shopping: 11 },
  { day: "Fri", food: 29, drink: 17, grocery: 10, shopping: 8 },
  { day: "Sat", food: 48, drink: 28, grocery: 19, shopping: 14 },
  { day: "Sun", food: 44, drink: 25, grocery: 16, shopping: 12 },
];

const defaultChannels: SalesChannel[] = [
  { key: "food", label: "Disposable", color: "#a3ff12" },
  { key: "drink", label: "Alias", color: "#38bdf8" },
  { key: "grocery", label: "Rate burst", color: "#f97316" },
  { key: "shopping", label: "Invalid MX", color: "#f43f5e" },
];

interface CustomTooltipPayload {
  name: string;
  value: number;
  fill: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayload[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;

  const total = payload.reduce((sum, item) => sum + (item.value ?? 0), 0);

  return (
    <div className="min-w-[136px] rounded-xl border border-white/15 bg-[#101014]/95 p-3 text-white shadow-xl backdrop-blur-sm">
      <p className="mb-2 text-xs font-medium text-zinc-400">{label}</p>
      <div className="flex flex-col gap-1.5">
        {[...payload].reverse().map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: entry.fill }} />
              <span className="text-xs text-zinc-300">{entry.name}</span>
            </div>
            <span className="text-xs font-medium text-white tabular-nums">${entry.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between border-t border-white/10 pt-2">
        <span className="text-xs font-medium text-zinc-400">Total</span>
        <span className="text-xs font-semibold text-white tabular-nums">${total}</span>
      </div>
    </div>
  );
}

export function SalesBreakdownWidget({
  title = "AI spend avoided ($)",
  subtitle = "Sample 7-day breakdown",
  actionLabel = "Open app",
  data = defaultData,
  channels = defaultChannels,
  onActionClick,
}: SalesBreakdownWidgetProps) {
  return (
    <Card className="w-full max-w-sm rounded-3xl border-white/10 bg-[#141418] ring-0">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <h3 className="text-base leading-snug font-semibold text-white">{title}</h3>
            <p className="text-xs text-zinc-400">{subtitle}</p>
          </div>
          <Button1
            type="button"
            variant="outline"
            size="sm"
            onClick={onActionClick}
            className="h-8 shrink-0 rounded-lg border-white/15 bg-black/40 px-3 text-xs font-medium text-white hover:bg-white/10"
          >
            {actionLabel}
          </Button1>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barSize={22} barCategoryGap="0%">
              <CartesianGrid vertical={false} stroke="#27272e" strokeDasharray="2 4" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a1a1aa", fontSize: 12, fontWeight: 400 }}
              />
              <YAxis hide axisLine={false} tickLine={false} />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(255,255,255,0.04)", radius: 6 }}
              />
              {channels.map((channel) => (
                <Bar
                  key={channel.key}
                  dataKey={channel.key}
                  name={channel.label}
                  stackId="expense"
                  fill={channel.color}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {channels.map((channel) => (
            <div key={channel.key} className="flex items-center gap-1.5">
              <div
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: channel.color }}
              />
              <span className="text-[11px] font-medium text-zinc-400">{channel.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default SalesBreakdownWidget;
