import DashboardLayout from "@/components/dashboard/DashboardLayout";
import KpiCard from "@/components/dashboard/KpiCard";
import { Card } from "@/components/ui/card";
import { Clock, Users, Zap, DollarSign } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function InsightsPage() {
  const insights = useQuery(api.admin.getDashboardInsights);

  if (!insights) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading insights...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Insights & Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Deep dive into usage patterns and trends
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Total Sessions"
            value={insights.totalSessions}
            change={0}
            trend="neutral"
            icon={<Clock className="w-6 h-6" />}
          />
          <KpiCard
            title="New Users (30d)"
            value={insights.newUsers}
            change={0}
            trend="neutral"
            icon={<Users className="w-6 h-6" />}
          />
          <KpiCard
            title="Active Users (7d)"
            value={insights.activeUsers}
            change={0}
            trend="neutral"
            icon={<Zap className="w-6 h-6" />}
          />
          <KpiCard
            title="Total Messages"
            value={insights.totalMessages}
            change={0}
            trend="neutral"
            icon={<DollarSign className="w-6 h-6" />}
          />
        </div>

        {/* Charts Coming Soon Placeholder */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg p-8 border-2 border-dashed border-primary/20">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold text-primary">
              📊 Time-Series Charts Coming Soon
            </h3>
            <p className="text-muted-foreground">
              Historical trend analysis will be available once we implement data
              tracking over time.
            </p>
          </div>
        </div>

        {/* Persona Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Persona Popularity</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {insights.personaDistribution.map((persona, index) => {
              const colors = [
                "bg-blue-500",
                "bg-green-500",
                "bg-yellow-500",
                "bg-purple-500",
              ];
              return (
                <div key={persona.persona} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">
                      {persona.persona}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {(
                        (persona.sessions / insights.totalSessions) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[index % colors.length]}`}
                      style={{
                        width: `${(persona.sessions / insights.totalSessions) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{persona.sessions} sessions</span>
                    <span>{persona.messages} msgs</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Peak Usage Hours - Coming Soon */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Peak Usage Hours</h3>
          <div className="text-center py-8 text-muted-foreground">
            <p>
              Peak usage tracking will be available once we implement hourly
              data aggregation.
            </p>
          </div>
        </Card>

        {/* Cost Analysis */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">Chat Cost (Claude)</p>
            <p className="text-3xl font-bold mt-2">
              ${insights.chatCost.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Conversation messages
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">
              Gemini Cost (Character Gen)
            </p>
            <p className="text-3xl font-bold mt-2">
              ${insights.geminiCost.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Custom character creation
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">Total Platform Cost</p>
            <p className="text-3xl font-bold mt-2">
              ${insights.totalCost.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">
              Avg. Cost Per Session
            </p>
            <p className="text-3xl font-bold mt-2">
              ${insights.avgCostPerSession.toFixed(4)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Across all sessions
            </p>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
