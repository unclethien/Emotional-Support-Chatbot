// Admin dashboard queries - restricted to admin users only
import { v } from "convex/values";
import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";

// Helper: Check if user has admin role
const isAdmin = async (ctx: QueryCtx) => {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  // Check user role in database
  const user = await ctx.db
    .query("users")
    .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
    .first();

  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized - admin access required");
  }

  return true;
};

// Get all users summary (admin only)
export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    // Group sessions by user
    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();

    // Create user map
    const userMap = new Map<
      string,
      {
        userId: string;
        totalSessions: number;
        totalMessages: number;
        totalCost: number;
        lastActive: number;
        firstSeen: number;
        preferredPersona: string;
      }
    >();

    for (const session of sessions) {
      const existing = userMap.get(session.userId);
      const sessionMessages = messages.filter(
        (m) => m.sessionId === session._id
      );
      const sessionCost = sessionMessages.reduce(
        (sum, m) => sum + (m.cost ?? 0),
        0
      );

      if (existing) {
        existing.totalSessions++;
        existing.totalMessages += sessionMessages.length;
        existing.totalCost += sessionCost;
        existing.lastActive = Math.max(existing.lastActive, session.updatedAt);
      } else {
        userMap.set(session.userId, {
          userId: session.userId,
          totalSessions: 1,
          totalMessages: sessionMessages.length,
          totalCost: sessionCost,
          lastActive: session.updatedAt,
          firstSeen: session.createdAt,
          preferredPersona: session.persona,
        });
      }
    }

    return Array.from(userMap.values()).map((user) => ({
      id: user.userId,
      joinedAt: user.firstSeen,
      lastActive: user.lastActive,
      totalSessions: user.totalSessions,
      totalMessages: user.totalMessages,
      totalCost: user.totalCost,
      preferredPersona: user.preferredPersona,
      status: getUserStatus(user.lastActive),
    }));
  },
});

// Get user detail (admin only)
export const getUserDetail = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const userSessions = await Promise.all(
      sessions.map(async (session) => {
        const messages = await ctx.db
          .query("messages")
          .withIndex("by_session", (q) => q.eq("sessionId", session._id))
          .collect();

        const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
        const inputTokens = messages.reduce(
          (sum, m) => sum + (m.inputTokens ?? 0),
          0
        );
        const outputTokens = messages.reduce(
          (sum, m) => sum + (m.outputTokens ?? 0),
          0
        );
        const preview = messages.find((m) => m.role === "user")?.content;

        return {
          id: session._id,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
          persona: session.persona,
          messageCount: messages.length,
          totalCost,
          inputTokens,
          outputTokens,
          preview,
        };
      })
    );

    return {
      userId,
      sessions: userSessions,
      totalSessions: sessions.length,
      totalMessages: userSessions.reduce((acc, s) => acc + s.messageCount, 0),
      totalCost: userSessions.reduce((acc, s) => acc + (s.totalCost || 0), 0),
    };
  },
});

// Get dashboard insights (admin only)
export const getDashboardInsights = query({
  args: {},
  handler: async (ctx) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();

    // Calculate unique users
    const uniqueUsers = new Set(sessions.map((s) => s.userId));

    // Calculate active users (last 7 days)
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const activeUserIds = new Set(
      sessions.filter((s) => s.updatedAt > sevenDaysAgo).map((s) => s.userId)
    );

    // Calculate new users (last 30 days)
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const newUserIds = new Set(
      sessions.filter((s) => s.createdAt > thirtyDaysAgo).map((s) => s.userId)
    );

    // Total costs
    const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);

    // Persona distribution
    const personaMap = new Map<
      string,
      { sessions: number; messages: number }
    >();
    for (const session of sessions) {
      const existing = personaMap.get(session.persona) || {
        sessions: 0,
        messages: 0,
      };
      const sessionMessages = messages.filter(
        (m) => m.sessionId === session._id
      );
      existing.sessions++;
      existing.messages += sessionMessages.length;
      personaMap.set(session.persona, existing);
    }

    const personaDistribution = Array.from(personaMap.entries()).map(
      ([persona, data]) => ({
        persona,
        sessions: data.sessions,
        messages: data.messages,
        avgDuration: 0, // TODO: Calculate from session timestamps
      })
    );

    return {
      totalUsers: uniqueUsers.size,
      activeUsers: activeUserIds.size,
      newUsers: newUserIds.size,
      totalSessions: sessions.length,
      totalMessages: messages.length,
      totalCost,
      avgMessagesPerSession:
        sessions.length > 0 ? messages.length / sessions.length : 0,
      avgCostPerSession: sessions.length > 0 ? totalCost / sessions.length : 0,
      personaDistribution,
    };
  },
});

// Helper function
function getUserStatus(lastActive: number): "active" | "inactive" | "new" {
  const daysSinceActive = (Date.now() - lastActive) / (24 * 60 * 60 * 1000);
  const daysSinceCreated = (Date.now() - lastActive) / (24 * 60 * 60 * 1000);

  if (daysSinceCreated < 7) return "new";
  if (daysSinceActive < 7) return "active";
  return "inactive";
}
