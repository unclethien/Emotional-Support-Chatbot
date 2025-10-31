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
    const customCharacters = await ctx.db.query("customCharacters").collect();

    // Create user map
    const userMap = new Map<
      string,
      {
        userId: string;
        totalSessions: number;
        totalMessages: number;
        chatCost: number;
        geminiCost: number;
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
        existing.chatCost += sessionCost;
        existing.lastActive = Math.max(existing.lastActive, session.updatedAt);
      } else {
        userMap.set(session.userId, {
          userId: session.userId,
          totalSessions: 1,
          totalMessages: sessionMessages.length,
          chatCost: sessionCost,
          geminiCost: 0,
          lastActive: session.updatedAt,
          firstSeen: session.createdAt,
          preferredPersona: session.persona,
        });
      }
    }

    // Add Gemini costs from custom characters
    for (const character of customCharacters) {
      const existing = userMap.get(character.userId);
      if (existing) {
        existing.geminiCost += character.generationCost ?? 0;
      } else {
        // User created characters but has no sessions yet
        userMap.set(character.userId, {
          userId: character.userId,
          totalSessions: 0,
          totalMessages: 0,
          chatCost: 0,
          geminiCost: character.generationCost ?? 0,
          lastActive: character.updatedAt,
          firstSeen: character.createdAt,
          preferredPersona: "default",
        });
      }
    }

    // Enrich with user profile data
    const enrichedUsers = await Promise.all(
      Array.from(userMap.values()).map(async (user) => {
        const userProfile = await ctx.db
          .query("users")
          .withIndex("by_userId", (q) => q.eq("userId", user.userId))
          .first();

        return {
          id: user.userId,
          name: userProfile?.name,
          email: userProfile?.email,
          picture: userProfile?.picture,
          joinedAt: user.firstSeen,
          lastActive: user.lastActive,
          totalSessions: user.totalSessions,
          totalMessages: user.totalMessages,
          chatCost: user.chatCost,
          geminiCost: user.geminiCost,
          totalCost: user.chatCost + user.geminiCost,
          preferredPersona: user.preferredPersona,
          status: getUserStatus(user.lastActive),
        };
      })
    );

    return enrichedUsers;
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
    const customCharacters = await ctx.db.query("customCharacters").collect();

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
    const chatCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
    const geminiCost = customCharacters.reduce(
      (sum, c) => sum + (c.generationCost ?? 0),
      0
    );
    const totalCost = chatCost + geminiCost;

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
      chatCost,
      geminiCost,
      totalCost,
      avgMessagesPerSession:
        sessions.length > 0 ? messages.length / sessions.length : 0,
      avgCostPerSession: sessions.length > 0 ? totalCost / sessions.length : 0,
      personaDistribution,
    };
  },
});

// Get chart data for dashboard (admin only)
export const getChartData = query({
  args: {},
  handler: async (ctx) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();

    // Get last 30 days
    const days = 30;
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Initialize data structures
    const dailyActiveUsersMap = new Map<string, Set<string>>();
    const messageVolumeMap = new Map<string, number>();
    const dailyCostMap = new Map<string, number>();

    // Populate maps for last 30 days
    for (let i = 0; i < days; i++) {
      const date = new Date(now - i * dayMs);
      const dateStr = date.toISOString().split("T")[0];
      dailyActiveUsersMap.set(dateStr, new Set());
      messageVolumeMap.set(dateStr, 0);
      dailyCostMap.set(dateStr, 0);
    }

    // Process sessions for active users
    for (const session of sessions) {
      const sessionDate = new Date(session.updatedAt)
        .toISOString()
        .split("T")[0];
      if (dailyActiveUsersMap.has(sessionDate)) {
        dailyActiveUsersMap.get(sessionDate)!.add(session.userId);
      }
    }

    // Process messages for volume and cost
    for (const message of messages) {
      const messageDate = new Date(message.createdAt)
        .toISOString()
        .split("T")[0];

      if (messageVolumeMap.has(messageDate)) {
        messageVolumeMap.set(
          messageDate,
          messageVolumeMap.get(messageDate)! + 1
        );
      }

      if (dailyCostMap.has(messageDate)) {
        dailyCostMap.set(
          messageDate,
          dailyCostMap.get(messageDate)! + (message.cost ?? 0)
        );
      }
    }

    // Convert to chart format (oldest to newest)
    const dates = Array.from(dailyActiveUsersMap.keys()).sort();

    return {
      dailyActiveUsers: dates.map((date) => ({
        date,
        value: dailyActiveUsersMap.get(date)!.size,
      })),
      messageVolume: dates.map((date) => ({
        date,
        value: messageVolumeMap.get(date)!,
      })),
      dailyCost: dates.map((date) => ({
        date,
        value: Number(dailyCostMap.get(date)!.toFixed(4)),
      })),
    };
  },
});

// Get overview KPI block with word metrics (admin only)
export const getOverviewKPI = query({
  args: {
    from: v.optional(v.string()),
    to: v.optional(v.string()),
  },
  handler: async (ctx, { from, to }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();

    // Filter by date range if provided
    const fromMs = from ? new Date(from).getTime() : 0;
    const toMs = to ? new Date(to).getTime() : Date.now();

    const filteredSessions = sessions.filter(
      (s) => s.createdAt >= fromMs && s.createdAt <= toMs
    );
    const filteredMessages = messages.filter(
      (m) => m.createdAt >= fromMs && m.createdAt <= toMs
    );

    // Calculate unique users
    const uniqueUsers = new Set(filteredSessions.map((s) => s.userId));

    // Calculate active users (last 7 days)
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const activeUserIds = new Set(
      filteredSessions
        .filter((s) => s.updatedAt > sevenDaysAgo)
        .map((s) => s.userId)
    );

    // Total chat costs
    const chatCost = filteredMessages.reduce(
      (sum, m) => sum + (m.cost ?? 0),
      0
    );

    // Get all custom characters and calculate Gemini generation cost
    const allCustomCharacters = await ctx.db
      .query("customCharacters")
      .collect();
    const filteredCustomCharacters = allCustomCharacters.filter(
      (c) => c.createdAt >= fromMs && c.createdAt <= toMs
    );
    const geminiCost = filteredCustomCharacters.reduce(
      (sum, c) => sum + (c.generationCost ?? 0),
      0
    );

    const totalCost = chatCost + geminiCost;

    // Count only user messages for avg words per message
    const userMessages = filteredMessages.filter((m) => m.role === "user");
    const userWords = userMessages.reduce(
      (sum, m) => sum + (m.wordCount ?? 0),
      0
    );

    return {
      totalUsers: uniqueUsers.size,
      activeUsers7d: activeUserIds.size,
      totalMessages: filteredMessages.length,
      chatCost,
      geminiCost,
      totalCost,
      totalSessions: filteredSessions.length,
      avgMessagesPerSession:
        filteredSessions.length > 0
          ? filteredMessages.length / filteredSessions.length
          : 0,
      avgCostPerSession:
        filteredSessions.length > 0 ? totalCost / filteredSessions.length : 0,
      totalWords: userWords,
      avgWordsPerMessage:
        userMessages.length > 0 ? userWords / userMessages.length : 0,
    };
  },
});

// Get overview series data (DAU/WAU/MAU, message volume, words volume, cost)
export const getOverviewSeries = query({
  args: {
    from: v.optional(v.string()),
    to: v.optional(v.string()),
  },
  handler: async (ctx, { from, to }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();
    const customCharacters = await ctx.db.query("customCharacters").collect();

    // Get last 30 days by default
    const days = 30;
    const now = to ? new Date(to).getTime() : Date.now();
    const startTime = from
      ? new Date(from).getTime()
      : now - days * 24 * 60 * 60 * 1000;
    const dayMs = 24 * 60 * 60 * 1000;

    // Initialize maps for DAU
    const dailyActiveUsersMap = new Map<string, Set<string>>();
    const messageVolumeMap = new Map<string, number>();
    const wordsVolumeMap = new Map<string, number>();
    const dailyChatCostMap = new Map<string, number>();
    const dailyGeminiCostMap = new Map<string, number>();

    // Populate maps
    for (let time = startTime; time <= now; time += dayMs) {
      const date = new Date(time).toISOString().split("T")[0];
      dailyActiveUsersMap.set(date, new Set());
      messageVolumeMap.set(date, 0);
      wordsVolumeMap.set(date, 0);
      dailyChatCostMap.set(date, 0);
      dailyGeminiCostMap.set(date, 0);
    }

    // Process sessions for active users
    for (const session of sessions) {
      if (session.updatedAt >= startTime && session.updatedAt <= now) {
        const sessionDate = new Date(session.updatedAt)
          .toISOString()
          .split("T")[0];
        if (dailyActiveUsersMap.has(sessionDate)) {
          dailyActiveUsersMap.get(sessionDate)!.add(session.userId);
        }
      }
    }

    // Process messages for volume, words, and cost
    for (const message of messages) {
      if (message.createdAt >= startTime && message.createdAt <= now) {
        const messageDate = new Date(message.createdAt)
          .toISOString()
          .split("T")[0];

        if (messageVolumeMap.has(messageDate)) {
          messageVolumeMap.set(
            messageDate,
            messageVolumeMap.get(messageDate)! + 1
          );
        }

        // Only count user message words
        if (wordsVolumeMap.has(messageDate) && message.role === "user") {
          wordsVolumeMap.set(
            messageDate,
            wordsVolumeMap.get(messageDate)! + (message.wordCount ?? 0)
          );
        }

        if (dailyChatCostMap.has(messageDate)) {
          dailyChatCostMap.set(
            messageDate,
            dailyChatCostMap.get(messageDate)! + (message.cost ?? 0)
          );
        }
      }
    }

    // Process custom characters for Gemini costs
    for (const character of customCharacters) {
      if (character.createdAt >= startTime && character.createdAt <= now) {
        const characterDate = new Date(character.createdAt)
          .toISOString()
          .split("T")[0];

        if (dailyGeminiCostMap.has(characterDate)) {
          dailyGeminiCostMap.set(
            characterDate,
            dailyGeminiCostMap.get(characterDate)! +
              (character.generationCost ?? 0)
          );
        }
      }
    }

    // Convert to chart format
    const dates = Array.from(dailyActiveUsersMap.keys()).sort();

    // Calculate DAU
    const dau = dates.map((date) => ({
      ts: date,
      value: dailyActiveUsersMap.get(date)!.size,
    }));

    // Calculate WAU (7-day rolling window)
    const wau = dates.map((date, index) => {
      const weekStart = Math.max(0, index - 6);
      const weekUsers = new Set<string>();
      for (let i = weekStart; i <= index; i++) {
        const dayDate = dates[i];
        dailyActiveUsersMap.get(dayDate)!.forEach((u) => weekUsers.add(u));
      }
      return {
        ts: date,
        value: weekUsers.size,
      };
    });

    // Calculate MAU (30-day rolling window)
    const mau = dates.map((date, index) => {
      const monthStart = Math.max(0, index - 29);
      const monthUsers = new Set<string>();
      for (let i = monthStart; i <= index; i++) {
        const dayDate = dates[i];
        dailyActiveUsersMap.get(dayDate)!.forEach((u) => monthUsers.add(u));
      }
      return {
        ts: date,
        value: monthUsers.size,
      };
    });

    return {
      dau,
      wau,
      mau,
      messageVolume: dates.map((date) => ({
        ts: date,
        value: messageVolumeMap.get(date)!,
      })),
      wordsVolume: dates.map((date) => ({
        ts: date,
        value: wordsVolumeMap.get(date)!,
      })),
      dailyChatCost: dates.map((date) => ({
        ts: date,
        value: Number(dailyChatCostMap.get(date)!.toFixed(4)),
      })),
      dailyGeminiCost: dates.map((date) => ({
        ts: date,
        value: Number(dailyGeminiCostMap.get(date)!.toFixed(4)),
      })),
      dailyCost: dates.map((date) => ({
        ts: date,
        value: Number(
          (
            dailyChatCostMap.get(date)! + dailyGeminiCostMap.get(date)!
          ).toFixed(4)
        ),
      })),
    };
  },
});

// Get persona summary with distribution (admin only)
export const getPersonaSummary = query({
  args: {
    from: v.optional(v.string()),
    to: v.optional(v.string()),
  },
  handler: async (ctx, { from, to }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();

    // Filter by date range if provided
    const fromMs = from ? new Date(from).getTime() : 0;
    const toMs = to ? new Date(to).getTime() : Date.now();

    const filteredSessions = sessions.filter(
      (s) => s.createdAt >= fromMs && s.createdAt <= toMs
    );

    // Count sessions by persona
    const personaMap = new Map<string, number>();
    for (const session of filteredSessions) {
      personaMap.set(
        session.persona,
        (personaMap.get(session.persona) ?? 0) + 1
      );
    }

    const total = filteredSessions.length;
    const distribution = Array.from(personaMap.entries()).map(
      ([persona, count]) => ({
        persona: persona as "default" | "friendly" | "calm" | "motivational",
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
      })
    );

    return {
      distribution: distribution.sort((a, b) => b.count - a.count),
    };
  },
});

// Get health summary (sentiment, mood improvement, escalations)
export const getHealthSummary = query({
  args: {
    from: v.optional(v.string()),
    to: v.optional(v.string()),
  },
  handler: async (ctx, { from, to }) => {
    if (!(await isAdmin(ctx))) {
      throw new Error("Unauthorized - admin only");
    }

    const sessions = await ctx.db.query("sessions").collect();

    // Filter by date range (default: last 30 days)
    const toMs = to ? new Date(to).getTime() : Date.now();
    const fromMs = from
      ? new Date(from).getTime()
      : toMs - 30 * 24 * 60 * 60 * 1000;

    const filteredSessions = sessions.filter(
      (s) => s.createdAt >= fromMs && s.createdAt <= toMs
    );

    // Calculate average sentiment
    const sessionsWithSentiment = filteredSessions.filter(
      (s) => s.averageSentiment !== undefined
    );
    const avgSentiment =
      sessionsWithSentiment.length > 0
        ? sessionsWithSentiment.reduce(
            (sum, s) => sum + (s.averageSentiment ?? 0),
            0
          ) / sessionsWithSentiment.length
        : 0;

    // Calculate mood improvement (sessions where sentiment improved)
    // For now, we'll use a simple heuristic: positive sentiment = improvement
    const positiveSessions = sessionsWithSentiment.filter(
      (s) => (s.averageSentiment ?? 0) > 0.2
    );
    const moodImprovementPct =
      sessionsWithSentiment.length > 0
        ? (positiveSessions.length / sessionsWithSentiment.length) * 100
        : 0;

    // Escalations: sessions marked as high-risk or abandoned
    const escalations30d = filteredSessions.filter(
      (s) => s.isAbandoned || (s.engagementScore ?? 0) < 20
    ).length;

    return {
      avgSentiment,
      moodImprovementPct,
      escalations30d,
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
