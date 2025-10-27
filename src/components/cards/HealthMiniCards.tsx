import { Card } from "@/components/ui/card";
import { Smile, TrendingUp, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizeSentiment, getSentimentLabel } from "@/lib/metrics";
import type { HealthSummary } from "@/types/overview";

interface HealthMiniCardsProps {
  data?: HealthSummary;
  isLoading?: boolean;
}

export default function HealthMiniCards({
  data,
  isLoading,
}: HealthMiniCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-16 mt-2" />
          </Card>
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6">
            <p className="text-sm text-muted-foreground">No data</p>
          </Card>
        ))}
      </div>
    );
  }

  const sentimentScore = normalizeSentiment(data.avgSentiment);
  const sentimentLabel = getSentimentLabel(data.avgSentiment);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Sentiment */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-blue-100">
            <Smile className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Avg. Sentiment</p>
            <p className="text-2xl font-bold">
              {sentimentScore.toFixed(0)}/100
            </p>
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                sentimentLabel === "positive"
                  ? "bg-green-500"
                  : sentimentLabel === "negative"
                    ? "bg-red-500"
                    : "bg-yellow-500"
              }`}
              style={{ width: `${sentimentScore}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1 capitalize">
            {sentimentLabel}
          </p>
        </div>
      </Card>

      {/* Mood Improvement */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-green-100">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mood Improvement</p>
            <p className="text-2xl font-bold">
              {data.moodImprovementPct.toFixed(0)}%
            </p>
          </div>
        </div>
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-green-500"
              style={{ width: `${data.moodImprovementPct}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Sessions with positive sentiment
          </p>
        </div>
      </Card>

      {/* Escalations */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-amber-100">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Escalations</p>
            <p className="text-2xl font-bold">{data.escalations30d}</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Last 30 days
          <br />
          <span className="text-amber-600">
            {data.escalations30d > 10 ? "High" : "Normal"} activity
          </span>
        </p>
      </Card>
    </div>
  );
}
