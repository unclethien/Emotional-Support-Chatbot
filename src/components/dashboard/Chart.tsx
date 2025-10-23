import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";

interface ChartProps {
  data: Array<Record<string, unknown>>;
  title?: string;
  type?: "line" | "bar";
  dataKey: string;
  xKey?: string;
  color?: string;
  height?: number;
}

export default function Chart({
  data,
  title,
  type = "line",
  dataKey,
  xKey = "date",
  color = "#10b981",
  height = 300,
}: ChartProps) {
  const ChartComponent = type === "line" ? LineChart : BarChart;
  const DataComponent = type === "line" ? Line : Bar;

  return (
    <Card className="p-6">
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <ChartComponent data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey={xKey}
            className="text-xs"
            tick={{ fill: "#6b7280" }}
          />
          <YAxis className="text-xs" tick={{ fill: "#6b7280" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "0.5rem",
            }}
          />
          <DataComponent
            type={type === "line" ? "monotone" : undefined}
            dataKey={dataKey}
            stroke={color}
            fill={color}
            strokeWidth={2}
          />
        </ChartComponent>
      </ResponsiveContainer>
    </Card>
  );
}
