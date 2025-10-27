import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SeriesPoint } from "@/types/overview";

interface ActiveUsersSeriesProps {
  dau: SeriesPoint[];
  wau: SeriesPoint[];
  mau: SeriesPoint[];
}

type PeriodType = "dau" | "wau" | "mau";

const PERIOD_LABELS: Record<PeriodType, string> = {
  dau: "Daily Active Users",
  wau: "Weekly Active Users",
  mau: "Monthly Active Users",
};

export default function ActiveUsersSeries({
  dau,
  wau,
  mau,
}: ActiveUsersSeriesProps) {
  const [period, setPeriod] = useState<PeriodType>("dau");

  const data = period === "dau" ? dau : period === "wau" ? wau : mau;

  const chartData = data.map((point) => ({
    date: point.ts,
    value: point.value,
  }));

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">
          {PERIOD_LABELS[period]} (Last 30 Days)
        </h3>
        <Tabs
          value={period}
          onValueChange={(value) => setPeriod(value as PeriodType)}
        >
          <TabsList>
            <TabsTrigger value="dau">DAU</TabsTrigger>
            <TabsTrigger value="wau">WAU</TabsTrigger>
            <TabsTrigger value="mau">MAU</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="date"
            className="text-xs"
            tick={{ fill: "#6b7280", fontSize: 10 }}
            tickFormatter={(date) =>
              new Date(date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            }
          />
          <YAxis className="text-xs" tick={{ fill: "#6b7280" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "0.5rem",
            }}
            labelFormatter={(date) => new Date(date).toLocaleDateString()}
            formatter={(value: number) => [value, "Users"]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
