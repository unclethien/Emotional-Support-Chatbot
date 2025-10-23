// Session analytics functions
import { v } from "convex/values";
import { query, internalMutation } from "./_generated/server";

// Update session analytics when a message is added
export const updateSessionAnalytics = internalMutation({
  args: {
    sessionId: v.id("sessions"),
  },
  handler: async (ctx, args) => {
    // Get session
    const session = await ctx.db.get(args.sessionId);
    if (!session) return;

    // Get all messages in session
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    if (messages.length === 0) return;

    // Calculate metrics
    const userMessages = messages.filter((m) => m.role === "user");
    const assistantMessages = messages.filter((m) => m.role === "assistant");

    const firstMessage = messages[0];
    const lastMessage = messages[messages.length - 1];
    const durationMs = lastMessage.createdAt - firstMessage.createdAt;

    // Calculate average sentiment
    const messagesWithSentiment = messages.filter(
      (m) => m.sentiment !== undefined
    );
    const averageSentiment =
      messagesWithSentiment.length > 0
        ? messagesWithSentiment.reduce(
            (sum, m) => sum + (m.sentiment || 0),
            0
          ) / messagesWithSentiment.length
        : undefined;

    // Calculate engagement score (based on message frequency and length)
    const avgTimeBetweenMessages =
      messages.length > 1 ? durationMs / (messages.length - 1) : 0;
    const avgMessageLength =
      messages.reduce((sum, m) => sum + m.content.length, 0) / messages.length;

    // Engagement score: 0-100
    // Lower time between messages = higher engagement
    // Longer messages = higher engagement
    const timeScore = Math.max(0, 100 - (avgTimeBetweenMessages / 60000) * 10); // Penalize slow responses
    const lengthScore = Math.min(100, (avgMessageLength / 200) * 100); // Reward longer messages
    const engagementScore = timeScore * 0.6 + lengthScore * 0.4;

    // Determine if session was abandoned (< 3 messages or last message > 5 min ago)
    const now = Date.now();
    const timeSinceLastMessage = now - lastMessage.createdAt;
    const isAbandoned =
      messages.length < 3 || timeSinceLastMessage > 5 * 60 * 1000;

    // Update session
    await ctx.db.patch(args.sessionId, {
      messageCount: messages.length,
      userMessageCount: userMessages.length,
      assistantMessageCount: assistantMessages.length,
      durationMs,
      lastActivityAt: lastMessage.createdAt,
      isAbandoned,
      averageSentiment,
      engagementScore: Math.round(engagementScore),
      updatedAt: now,
    });
  },
});

// Get session analytics summary
export const getSessionAnalytics = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (user?.role !== "admin") {
      throw new Error("Unauthorized - admin only");
    }

    // Get all sessions
    const sessions = await ctx.db.query("sessions").collect();

    // Calculate metrics
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter((s) => !s.isAbandoned).length;
    const abandonedSessions = sessions.filter((s) => s.isAbandoned).length;
    const abandonmentRate =
      totalSessions > 0 ? (abandonedSessions / totalSessions) * 100 : 0;

    const avgMessagesPerSession =
      sessions.length > 0
        ? sessions.reduce((sum, s) => sum + (s.messageCount || 0), 0) /
          sessions.length
        : 0;

    const avgSessionDuration =
      sessions.length > 0
        ? sessions.reduce((sum, s) => sum + (s.durationMs || 0), 0) /
          sessions.length
        : 0;

    const avgEngagement =
      sessions.length > 0
        ? sessions.reduce((sum, s) => sum + (s.engagementScore || 0), 0) /
          sessions.length
        : 0;

    const avgSentiment =
      sessions.filter((s) => s.averageSentiment !== undefined).length > 0
        ? sessions
            .filter((s) => s.averageSentiment !== undefined)
            .reduce((sum, s) => sum + (s.averageSentiment || 0), 0) /
          sessions.filter((s) => s.averageSentiment !== undefined).length
        : undefined;

    // Get sentiment distribution
    const positiveSessions = sessions.filter(
      (s) => (s.averageSentiment || 0) > 0.2
    ).length;
    const neutralSessions = sessions.filter(
      (s) => Math.abs(s.averageSentiment || 0) <= 0.2
    ).length;
    const negativeSessions = sessions.filter(
      (s) => (s.averageSentiment || 0) < -0.2
    ).length;

    return {
      totalSessions,
      completedSessions,
      abandonedSessions,
      abandonmentRate,
      avgMessagesPerSession,
      avgSessionDurationMs: avgSessionDuration,
      avgEngagementScore: avgEngagement,
      avgSentiment,
      sentimentDistribution: {
        positive: positiveSessions,
        neutral: neutralSessions,
        negative: negativeSessions,
      },
    };
  },
});

// Get detailed session analytics for a user
export const getUserSessionAnalytics = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (user?.role !== "admin") {
      throw new Error("Unauthorized - admin only");
    }

    // Get user sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return sessions.map((s) => ({
      sessionId: s._id,
      createdAt: s.createdAt,
      persona: s.persona,
      messageCount: s.messageCount || 0,
      userMessageCount: s.userMessageCount || 0,
      assistantMessageCount: s.assistantMessageCount || 0,
      durationMs: s.durationMs || 0,
      isAbandoned: s.isAbandoned || false,
      averageSentiment: s.averageSentiment,
      engagementScore: s.engagementScore || 0,
    }));
  },
});
