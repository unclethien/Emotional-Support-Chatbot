import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Personality } from "@/types/overview";

interface PersonaPieProps {
  distribution: Array<{
    persona: Personality;
    count: number;
    percentage: number;
  }>;
}

const PERSONA_COLORS: Record<Personality, string> = {
  default: "#10b981", // emerald
  friendly: "#3b82f6", // blue
  calm: "#8b5cf6", // violet
  motivational: "#f59e0b", // amber
};

const PERSONA_LABELS: Record<Personality, string> = {
  default: "Default",
  friendly: "Friendly",
  calm: "Calm",
  motivational: "Motivational",
};

export default function PersonaPie({ distribution }: PersonaPieProps) {
  const chartData = distribution.map((item) => ({
    name: PERSONA_LABELS[item.persona],
    value: item.count,
    percentage: item.percentage,
  }));

  if (distribution.length === 0 || distribution.every((d) => d.count === 0)) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Personality Distribution</h3>
        <div className="flex items-center justify-center h-[250px]">
          <p className="text-muted-foreground text-sm">No data available</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Personality Distribution</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={(props: { name?: string; percentage?: number }) =>
              `${props.name}: ${(props.percentage || 0).toFixed(0)}%`
            }
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((_entry, index) => {
              const persona = distribution[index].persona;
              return (
                <Cell key={`cell-${index}`} fill={PERSONA_COLORS[persona]} />
              );
            })}
          </Pie>
          <Tooltip
            content={({ payload }) => {
              if (!payload || payload.length === 0) return null;
              const data = payload[0].payload;
              return (
                <div className="bg-white p-3 border rounded-lg shadow-sm">
                  <p className="font-semibold">{data.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {data.value} sessions ({data.percentage.toFixed(1)}%)
                  </p>
                </div>
              );
            }}
          />
          <Legend
            content={() => (
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {distribution.map((item) => (
                  <Badge
                    key={item.persona}
                    variant="outline"
                    style={{
                      borderColor: PERSONA_COLORS[item.persona],
                      color: PERSONA_COLORS[item.persona],
                    }}
                  >
                    {PERSONA_LABELS[item.persona]}: {item.count}
                  </Badge>
                ))}
              </div>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
