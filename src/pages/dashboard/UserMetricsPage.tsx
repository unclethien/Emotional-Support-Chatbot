import { useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  MessageSquare,
  FileText,
  TrendingUp,
  Activity,
  Target,
  Smile,
  Clock,
  Calendar,
} from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6"];

export default function UserMetricsPage() {
  const { userId } = useParams<{ userId: string }>();
  const metrics = useQuery(api.userMetrics.getUserMetrics, {
    userId: userId || "",
  });

  if (!userId) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Invalid user ID</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!metrics) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Format time of day data
  const timeOfDayData = metrics.timeOfDayActive.map((count, hour) => ({
    hour: `${hour}:00`,
    count,
  }));

  // Format personality data for pie chart
  const personalityData = metrics.personalityDistribution.map((p) => ({
    name: p.persona,
    value: p.sessions,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {metrics.userName || "User"} Metrics
            </h1>
            <p className="text-muted-foreground mt-1">{metrics.userEmail}</p>
            <p className="text-sm text-muted-foreground">
              Last active: {new Date(metrics.lastActive).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Badge
              variant={
                metrics.highEngagementSessions > 0 ? "default" : "secondary"
              }
            >
              {metrics.highEngagementSessions > 0
                ? "High Engagement"
                : "Standard User"}
            </Badge>
            <Badge variant="outline">{metrics.mostUsedPersonality}</Badge>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold">{metrics.totalSessions}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Messages</p>
                <p className="text-2xl font-bold">{metrics.messageCount}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Words</p>
                <p className="text-2xl font-bold">
                  {metrics.wordCount.toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Avg Words/Message
                </p>
                <p className="text-2xl font-bold">
                  {metrics.avgWordsPerMessage.toFixed(1)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Avg Session Duration
                </p>
                <p className="text-2xl font-bold">
                  {metrics.avgSessionDuration.toFixed(1)} min
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Target className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Engagement Score
                </p>
                <p className="text-2xl font-bold">
                  {metrics.avgEngagementScore.toFixed(0)}/100
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-pink-100 rounded-lg">
                <Smile className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Sentiment</p>
                <p className="text-2xl font-bold">
                  {metrics.avgSentiment > 0 ? "+" : ""}
                  {metrics.avgSentiment.toFixed(2)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <Calendar className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Days Active/Week
                </p>
                <p className="text-2xl font-bold">
                  {metrics.daysActivePerWeek.toFixed(1)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs for detailed views */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
            <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Weekly Activity Trend */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">
                  Weekly Activity Trend
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={metrics.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="weekStart"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(date) =>
                        new Date(date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(date) =>
                        `Week of ${new Date(date).toLocaleDateString()}`
                      }
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="sessionsCount"
                      stroke="#10b981"
                      name="Sessions"
                    />
                    <Line
                      type="monotone"
                      dataKey="messagesCount"
                      stroke="#3b82f6"
                      name="Messages"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              {/* Words per Week */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Words per Week</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={metrics.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="weekStart"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(date) =>
                        new Date(date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(date) =>
                        `Week of ${new Date(date).toLocaleDateString()}`
                      }
                    />
                    <Bar dataKey="wordsCount" fill="#8b5cf6" name="Words" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Personality Distribution */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">
                  Personality Preferences
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={personalityData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(props: { name?: string; percent?: number }) =>
                        `${props.name}: ${((props.percent || 0) * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {personalityData.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Time of Day Activity */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">
                  Activity by Time of Day
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={timeOfDayData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="hour"
                      tick={{ fontSize: 10 }}
                      interval={2}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" name="Sessions" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </TabsContent>

          {/* Engagement Tab */}
          <TabsContent value="engagement" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  High Engagement Sessions
                </p>
                <p className="text-3xl font-bold mt-2">
                  {metrics.highEngagementSessions}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {metrics.totalSessions > 0
                    ? (
                        (metrics.highEngagementSessions /
                          metrics.totalSessions) *
                        100
                      ).toFixed(1)
                    : 0}
                  % of total
                </p>
              </Card>

              <Card className="p-6">
                <p className="text-sm text-muted-foreground">Drop-off Rate</p>
                <p className="text-3xl font-bold mt-2">
                  {metrics.sessionDropOffRate.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Sessions ended early
                </p>
              </Card>

              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  Avg Words per Session
                </p>
                <p className="text-3xl font-bold mt-2">
                  {metrics.avgWordsPerSession.toFixed(0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  User words only
                </p>
              </Card>
            </div>

            {/* Weekly Engagement Score */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                Engagement Score by Week
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metrics.weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="weekStart"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                  />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    labelFormatter={(date) =>
                      `Week of ${new Date(date).toLocaleDateString()}`
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="avgEngagement"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Engagement Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </TabsContent>

          {/* Sentiment Tab */}
          <TabsContent value="sentiment" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Sentiment Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metrics.sentimentTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                  />
                  <YAxis domain={[-1, 1]} />
                  <Tooltip
                    labelFormatter={(date) =>
                      new Date(date).toLocaleDateString()
                    }
                    formatter={(value: number, name: string) => [
                      value.toFixed(2),
                      name === "sentiment" ? "Sentiment" : name,
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="sentiment"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Sentiment Distribution */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  Positive Sessions
                </p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {
                    metrics.sentimentTrend.filter((s) => s.label === "positive")
                      .length
                  }
                </p>
              </Card>
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  Neutral Sessions
                </p>
                <p className="text-3xl font-bold text-gray-600 mt-2">
                  {
                    metrics.sentimentTrend.filter((s) => s.label === "neutral")
                      .length
                  }
                </p>
              </Card>
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  Negative Sessions
                </p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {
                    metrics.sentimentTrend.filter((s) => s.label === "negative")
                      .length
                  }
                </p>
              </Card>
            </div>
          </TabsContent>

          {/* Patterns Tab */}
          <TabsContent value="patterns" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                Personality Usage Details
              </h3>
              <div className="space-y-4">
                {metrics.personalityDistribution.map((persona) => (
                  <div
                    key={persona.persona}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-semibold capitalize">
                        {persona.persona}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {persona.sessions} sessions · {persona.messages}{" "}
                        messages
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">
                        {persona.words.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {persona.avgWordsPerMessage.toFixed(1)} words/message
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
