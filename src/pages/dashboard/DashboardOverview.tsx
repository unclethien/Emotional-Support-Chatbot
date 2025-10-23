import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import KpiCard from "@/components/dashboard/KpiCard";
import { Users, MessageSquare, DollarSign, Activity } from "lucide-react";

export default function DashboardOverview() {
  const insights = useQuery(api.admin.getDashboardInsights);

  if (!insights) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-muted-foreground mt-1">
            Monitor key metrics and system performance
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Total Users"
            value={insights.totalUsers}
            change={12.5}
            trend="up"
            icon={<Users className="w-6 h-6" />}
          />
          <KpiCard
            title="Active Users"
            value={insights.activeUsers}
            description="Last 7 days"
            change={8.2}
            trend="up"
            icon={<Activity className="w-6 h-6" />}
          />
          <KpiCard
            title="Total Messages"
            value={insights.totalMessages.toLocaleString()}
            change={15.3}
            trend="up"
            icon={<MessageSquare className="w-6 h-6" />}
          />
          <KpiCard
            title="Total Cost"
            value={`$${insights.totalCost.toFixed(2)}`}
            description="All time"
            change={-3.1}
            trend="down"
            icon={<DollarSign className="w-6 h-6" />}
          />
        </div>

        {/* Persona Distribution & Charts Placeholder */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">Persona Distribution</h3>
            <div className="space-y-3">
              {insights.personaDistribution.map((persona) => (
                <div
                  key={persona.persona}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span className="text-sm font-medium capitalize">
                      {persona.persona}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {persona.sessions} sessions
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {persona.messages} messages
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold mb-2 text-blue-900">
              📊 Charts Coming Soon
            </h3>
            <p className="text-sm text-blue-700">
              Time-series charts for daily active users, message volume, and
              cost trends will be available once we implement historical data
              tracking.
            </p>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-white p-6 rounded-lg border">
            <p className="text-sm text-muted-foreground">
              Avg. Messages/Session
            </p>
            <p className="text-2xl font-bold mt-1">
              {insights.avgMessagesPerSession.toFixed(1)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg border">
            <p className="text-sm text-muted-foreground">Avg. Cost/Session</p>
            <p className="text-2xl font-bold mt-1">
              ${insights.avgCostPerSession.toFixed(4)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg border">
            <p className="text-sm text-muted-foreground">Total Sessions</p>
            <p className="text-2xl font-bold mt-1">{insights.totalSessions}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
