import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import KpiCard from "@/components/dashboard/KpiCard";
import PersonaPie from "@/components/charts/PersonaPie";
import ActiveUsersSeries from "@/components/charts/ActiveUsersSeries";
import WordsVolume from "@/components/charts/WordsVolume";
import HealthMiniCards from "@/components/cards/HealthMiniCards";
import {
  Users,
  MessageSquare,
  DollarSign,
  Activity,
  FileText,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardOverview() {
  const insights = useQuery(api.admin.getDashboardInsights);
  const chartData = useQuery(api.admin.getChartData);
  const kpiData = useQuery(api.admin.getOverviewKPI, {});
  const seriesData = useQuery(api.admin.getOverviewSeries, {});
  const personaData = useQuery(api.admin.getPersonaSummary, {});
  const healthData = useQuery(api.admin.getHealthSummary, {});

  if (!insights || !chartData || !kpiData || !seriesData || !personaData) {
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
            value={kpiData.totalUsers}
            change={12.5}
            trend="up"
            icon={<Users className="w-6 h-6" />}
            tooltip="Total number of unique users who have started a conversation"
          />
          <KpiCard
            title="Active Users"
            value={kpiData.activeUsers7d}
            description="Last 7 days"
            change={8.2}
            trend="up"
            icon={<Activity className="w-6 h-6" />}
            tooltip="Users who have been active in the last 7 days"
          />
          <KpiCard
            title="Total Messages"
            value={kpiData.totalMessages.toLocaleString()}
            change={15.3}
            trend="up"
            icon={<MessageSquare className="w-6 h-6" />}
            tooltip="Total number of messages exchanged in all conversations"
          />
          <KpiCard
            title="Total Cost"
            value={`$${kpiData.totalCost.toFixed(2)}`}
            description="All time"
            change={-3.1}
            trend="down"
            icon={<DollarSign className="w-6 h-6" />}
            tooltip="Total cost of API usage across all conversations"
          />
        </div>

        {/* Persona Distribution & Daily Active Users Chart */}
        <div className="grid gap-4 md:grid-cols-2">
          <PersonaPie distribution={personaData.distribution} />
          <ActiveUsersSeries
            dau={seriesData.dau}
            wau={seriesData.wau}
            mau={seriesData.mau}
          />
        </div>

        {/* Health & Quality Signals */}
        <HealthMiniCards data={healthData} isLoading={!healthData} />

        {/* Health & Quality Signals */}
        <HealthMiniCards data={healthData} isLoading={!healthData} />

        {/* Message Volume, Words Volume & Daily Cost Charts */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">
              Message Volume (Last 30 Days)
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData.messageVolume}>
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
                />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <WordsVolume data={seriesData.wordsVolume} />

          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                Daily Cost (Last 30 Days)
              </h3>
              <div className="flex gap-2 text-xs">
                <span className="text-muted-foreground">
                  Est. Cost/1K Msgs: $
                  {((kpiData.totalCost / kpiData.totalMessages) * 1000).toFixed(
                    2
                  )}
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData.dailyCost}>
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
                  formatter={(value: number) => [
                    `$${value.toFixed(4)}`,
                    "Cost",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Additional Stats with Word Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <KpiCard
            title="Avg. Messages/Session"
            value={kpiData.avgMessagesPerSession.toFixed(1)}
            icon={<MessageSquare className="w-5 h-5" />}
            tooltip="Average number of messages per conversation session"
          />
          <KpiCard
            title="Avg. Cost/Session"
            value={`$${kpiData.avgCostPerSession.toFixed(4)}`}
            icon={<DollarSign className="w-5 h-5" />}
            tooltip="Average API cost per conversation session"
          />
          <KpiCard
            title="Total Sessions"
            value={kpiData.totalSessions.toLocaleString()}
            icon={<Activity className="w-5 h-5" />}
            tooltip="Total number of conversation sessions"
          />
          <KpiCard
            title="Total Words"
            value={kpiData.totalWords.toLocaleString()}
            icon={<FileText className="w-5 h-5" />}
            tooltip="Total number of words written by users"
          />
          <KpiCard
            title="Avg. Words/Message"
            value={kpiData.avgWordsPerMessage.toFixed(1)}
            icon={<TrendingUp className="w-5 h-5" />}
            tooltip="Average number of words per user message"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
