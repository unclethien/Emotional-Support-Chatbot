import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import type { SeriesPoint } from "@/types/overview";

interface WordsVolumeProps {
  data: SeriesPoint[];
}

export default function WordsVolume({ data }: WordsVolumeProps) {
  const chartData = data.map((point) => ({
    date: point.ts,
    value: point.value,
  }));

  if (data.length === 0 || data.every((d) => d.value === 0)) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">
          Words Volume (Last 30 Days)
        </h3>
        <div className="flex items-center justify-center h-[250px]">
          <p className="text-muted-foreground text-sm">No data available</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">
        Words Volume (Last 30 Days)
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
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
            formatter={(value: number) => [value.toLocaleString(), "Words"]}
          />
          <Bar dataKey="value" fill="#8b5cf6" />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
