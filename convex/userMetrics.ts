// User metrics queries
import { v } from "convex/values";
import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";

// Helper: Check if user is admin
const isAdmin = async (ctx: QueryCtx) => {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
    .first();

  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized - admin access required");
  }

  return true;
};

// Get detailed metrics for a specific user
export const getUserMetrics = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized");
    }

    // Get user info
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    // Get all sessions for this user
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (sessions.length === 0) {
      return {
        userId,
        userName: user.name || null,
        userEmail: user.email,
        lastActive: new Date(user.lastLoginAt).toISOString(),
        totalSessions: 0,
        avgSessionDuration: 0,
        messageCount: 0,
        wordCount: 0,
        avgWordsPerMessage: 0,
        avgWordsPerSession: 0,
        daysActivePerWeek: 0,
        sessionDropOffRate: 0,
        highEngagementSessions: 0,
        totalEngagementScore: 0,
        avgEngagementScore: 0,
        sentimentTrend: [],
        avgSentiment: 0,
        timeOfDayActive: new Array(24).fill(0),
        topicsDiscussed: [],
        mostUsedPersonality: "default" as const,
        personalityDistribution: [],
        weeklyActivity: [],
        messageVolumeByWeek: [],
      };
    }

    // Calculate activity metrics
    const totalSessions = sessions.length;
    const totalMessages = sessions.reduce(
      (sum, s) => sum + (s.messageCount || 0),
      0
    );
    const userWords = sessions.reduce((sum, s) => sum + (s.userWords || 0), 0);
    const userMessages = sessions.reduce(
      (sum, s) => sum + (s.userMessageCount || 0),
      0
    );

    const avgWordsPerMessage = userMessages > 0 ? userWords / userMessages : 0;
    const avgWordsPerSession =
      totalSessions > 0 ? userWords / totalSessions : 0;

    const totalDurationMs = sessions.reduce(
      (sum, s) => sum + (s.durationMs || 0),
      0
    );
    const avgSessionDuration = totalDurationMs / (totalSessions * 60000); // in minutes

    // Calculate drop-off rate
    const abandonedSessions = sessions.filter((s) => s.isAbandoned).length;
    const sessionDropOffRate =
      totalSessions > 0 ? (abandonedSessions / totalSessions) * 100 : 0;

    // Calculate engagement metrics
    const highEngagementSessions = sessions.filter(
      (s) => s.isHighEngagement
    ).length;
    const totalEngagementScore = sessions.reduce(
      (sum, s) => sum + (s.engagementScore || 0),
      0
    );
    const avgEngagementScore =
      totalSessions > 0 ? totalEngagementScore / totalSessions : 0;

    // Calculate sentiment trends
    const sessionsWithSentiment = sessions.filter(
      (s) => s.averageSentiment !== undefined
    );
    const avgSentiment =
      sessionsWithSentiment.length > 0
        ? sessionsWithSentiment.reduce(
            (sum, s) => sum + (s.averageSentiment || 0),
            0
          ) / sessionsWithSentiment.length
        : 0;

    // Group sentiment by date
    const sentimentByDate = new Map<
      string,
      { sum: number; count: number; messages: number }
    >();
    for (const session of sessionsWithSentiment) {
      const date = new Date(session.createdAt).toISOString().split("T")[0];
      const existing = sentimentByDate.get(date) || {
        sum: 0,
        count: 0,
        messages: 0,
      };
      existing.sum += session.averageSentiment || 0;
      existing.count += 1;
      existing.messages += session.messageCount || 0;
      sentimentByDate.set(date, existing);
    }

    const sentimentTrend = Array.from(sentimentByDate.entries())
      .map(([date, data]) => {
        const sentiment = data.sum / data.count;
        return {
          date,
          sentiment,
          label: (sentiment > 0.2
            ? "positive"
            : sentiment < -0.2
              ? "negative"
              : "neutral") as "positive" | "neutral" | "negative",
          messageCount: data.messages,
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    // Calculate time of day activity (24 hour bins)
    const timeOfDayActive = new Array(24).fill(0);
    for (const session of sessions) {
      const hour = new Date(session.createdAt).getHours();
      timeOfDayActive[hour]++;
    }

    // Calculate personality distribution
    const personalityMap = new Map<
      string,
      { sessions: number; messages: number; words: number }
    >();
    for (const session of sessions) {
      const existing = personalityMap.get(session.persona) || {
        sessions: 0,
        messages: 0,
        words: 0,
      };
      existing.sessions++;
      existing.messages += session.userMessageCount || 0;
      existing.words += session.userWords || 0;
      personalityMap.set(session.persona, existing);
    }

    const personalityDistribution = Array.from(personalityMap.entries())
      .map(([persona, data]) => ({
        persona,
        sessions: data.sessions,
        messages: data.messages,
        words: data.words,
        avgWordsPerMessage: data.messages > 0 ? data.words / data.messages : 0,
      }))
      .sort((a, b) => b.sessions - a.sessions);

    const mostUsedPersonality =
      (personalityDistribution[0]?.persona as
        | "default"
        | "friendly"
        | "calm"
        | "motivational") || "default";

    // Calculate weekly activity
    const weeklyData = new Map<
      string,
      {
        sessions: number;
        messages: number;
        words: number;
        engagement: number;
        dates: Set<string>;
      }
    >();

    for (const session of sessions) {
      const date = new Date(session.createdAt);
      const weekStart = getWeekStart(date);
      const dateStr = new Date(session.createdAt).toISOString().split("T")[0];

      const existing = weeklyData.get(weekStart) || {
        sessions: 0,
        messages: 0,
        words: 0,
        engagement: 0,
        dates: new Set<string>(),
      };

      existing.sessions++;
      existing.messages += session.messageCount || 0;
      existing.words += session.userWords || 0;
      existing.engagement += session.engagementScore || 0;
      existing.dates.add(dateStr);

      weeklyData.set(weekStart, existing);
    }

    const weeklyActivity = Array.from(weeklyData.entries())
      .map(([weekStart, data]) => ({
        weekStart,
        sessionsCount: data.sessions,
        messagesCount: data.messages,
        wordsCount: data.words,
        avgEngagement: data.sessions > 0 ? data.engagement / data.sessions : 0,
        daysActive: data.dates.size,
      }))
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart));

    // Calculate days active per week (average)
    const daysActivePerWeek =
      weeklyActivity.length > 0
        ? weeklyActivity.reduce((sum, w) => sum + w.daysActive, 0) /
          weeklyActivity.length
        : 0;

    // Calculate message volume by week
    const messageVolumeByWeek = weeklyActivity.map((week) => ({
      weekStart: week.weekStart,
      userMessages: Math.round(week.messagesCount * 0.5), // Approximate user messages
      assistantMessages: Math.round(week.messagesCount * 0.5),
      totalWords: week.wordsCount,
      avgWordsPerMessage:
        week.messagesCount > 0 ? week.wordsCount / week.messagesCount : 0,
    }));

    return {
      userId,
      userName: user.name || null,
      userEmail: user.email,
      lastActive: new Date(
        sessions[sessions.length - 1].updatedAt
      ).toISOString(),
      totalSessions,
      avgSessionDuration,
      messageCount: totalMessages,
      wordCount: userWords,
      avgWordsPerMessage,
      avgWordsPerSession,
      daysActivePerWeek,
      sessionDropOffRate,
      highEngagementSessions,
      totalEngagementScore,
      avgEngagementScore,
      sentimentTrend,
      avgSentiment,
      timeOfDayActive,
      topicsDiscussed: [], // TODO: Implement topic extraction
      mostUsedPersonality,
      personalityDistribution,
      weeklyActivity,
      messageVolumeByWeek,
    };
  },
});

// Helper: Get start of week (Monday)
function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split("T")[0];
}
