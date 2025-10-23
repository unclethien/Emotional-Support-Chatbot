// Analytics Page - Display session analytics and engagement metrics
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import KpiCard from "@/components/dashboard/KpiCard";
import { Card } from "@/components/ui/card";
import {
  MessageSquare,
  Clock,
  TrendingUp,
  UserX,
  Smile,
  Meh,
  Frown,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function AnalyticsPage() {
  const analytics = useQuery(api.analytics.getSessionAnalytics);

  // Show loading state
  if (!analytics) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Format duration for display
  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  // Format sentiment for display
  const formatSentiment = (sentiment: number | undefined) => {
    if (sentiment === undefined) return "N/A";
    if (sentiment > 0.2) return "Positive";
    if (sentiment < -0.2) return "Negative";
    return "Neutral";
  };

  const sentimentColor = (sentiment: number | undefined) => {
    if (sentiment === undefined) return "text-gray-500";
    if (sentiment > 0.2) return "text-green-600";
    if (sentiment < -0.2) return "text-red-600";
    return "text-gray-600";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Session Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Detailed insights into user engagement and behavior
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Total Sessions"
            value={analytics.totalSessions}
            description="All time"
            icon={<MessageSquare className="w-6 h-6" />}
          />
          <KpiCard
            title="Avg Messages/Session"
            value={analytics.avgMessagesPerSession.toFixed(1)}
            description="Conversation length"
            icon={<MessageSquare className="w-6 h-6" />}
          />
          <KpiCard
            title="Avg Session Duration"
            value={formatDuration(analytics.avgSessionDurationMs)}
            description="Time spent"
            icon={<Clock className="w-6 h-6" />}
          />
          <KpiCard
            title="Avg Engagement"
            value={`${analytics.avgEngagementScore.toFixed(0)}%`}
            description="User involvement"
            icon={<TrendingUp className="w-6 h-6" />}
            trend={analytics.avgEngagementScore > 50 ? "up" : "down"}
          />
        </div>

        {/* Abandonment & Completion */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Session Completion</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Completed Sessions</span>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {analytics.completedSessions}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserX className="w-5 h-5 text-red-600" />
                  <span className="font-medium">Abandoned Sessions</span>
                </div>
                <span className="text-2xl font-bold text-red-600">
                  {analytics.abandonedSessions}
                </span>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Abandonment Rate
                  </span>
                  <span className="text-lg font-bold text-red-600">
                    {analytics.abandonmentRate.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full transition-all"
                    style={{ width: `${analytics.abandonmentRate}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Sentiment Analysis</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smile className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Positive</span>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {analytics.sentimentDistribution.positive}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Meh className="w-5 h-5 text-gray-600" />
                  <span className="font-medium">Neutral</span>
                </div>
                <span className="text-2xl font-bold text-gray-600">
                  {analytics.sentimentDistribution.neutral}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Frown className="w-5 h-5 text-red-600" />
                  <span className="font-medium">Negative</span>
                </div>
                <span className="text-2xl font-bold text-red-600">
                  {analytics.sentimentDistribution.negative}
                </span>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Overall Sentiment
                  </span>
                  <span
                    className={`text-lg font-bold ${sentimentColor(analytics.avgSentiment)}`}
                  >
                    {formatSentiment(analytics.avgSentiment)}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Insights */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900 mb-2">
                💬 Message Volume
              </p>
              <p className="text-xs text-blue-700">
                Users exchange an average of{" "}
                <strong>{analytics.avgMessagesPerSession.toFixed(1)}</strong>{" "}
                messages per session, indicating{" "}
                {analytics.avgMessagesPerSession > 5 ? "good" : "low"}{" "}
                conversation depth.
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm font-medium text-purple-900 mb-2">
                ⏱️ Session Length
              </p>
              <p className="text-xs text-purple-700">
                Average session duration is{" "}
                <strong>
                  {formatDuration(analytics.avgSessionDurationMs)}
                </strong>
                , showing{" "}
                {analytics.avgSessionDurationMs > 300000 ? "high" : "moderate"}{" "}
                user engagement time.
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm font-medium text-green-900 mb-2">
                📊 Engagement Score
              </p>
              <p className="text-xs text-green-700">
                Overall engagement score is{" "}
                <strong>{analytics.avgEngagementScore.toFixed(0)}%</strong>,{" "}
                {analytics.avgEngagementScore > 70
                  ? "excellent!"
                  : analytics.avgEngagementScore > 50
                    ? "good."
                    : "needs improvement."}
              </p>
            </div>

            <div className="bg-amber-50 rounded-lg p-4">
              <p className="text-sm font-medium text-amber-900 mb-2">
                ⚠️ Drop-off Rate
              </p>
              <p className="text-xs text-amber-700">
                <strong>{analytics.abandonmentRate.toFixed(1)}%</strong> of
                sessions are abandoned early.{" "}
                {analytics.abandonmentRate > 30
                  ? "Consider improving initial engagement."
                  : "Retention is healthy."}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
