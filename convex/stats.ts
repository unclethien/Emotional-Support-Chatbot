import { query } from "./_generated/server";
import { v } from "convex/values";

export const getCurrentSessionStats = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Verify the session belongs to the user
    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    const inputTokens = messages.reduce(
      (sum, m) => sum + (m.inputTokens ?? 0),
      0
    );
    const outputTokens = messages.reduce(
      (sum, m) => sum + (m.outputTokens ?? 0),
      0
    );
    const cost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);

    return { inputTokens, outputTokens, cost };
  },
});

export const getTodayStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { totalCost: 0, totalTokens: 0 };
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // Get user's sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    const sessionIds = sessions.map((s) => s._id);

    // Get messages from user's sessions created today
    const allMessages = await ctx.db
      .query("messages")
      .withIndex("by_created_at")
      .filter((q) => q.gte(q.field("createdAt"), startOfDay.getTime()))
      .collect();

    const messages = allMessages.filter((m) =>
      sessionIds.includes(m.sessionId)
    );

    const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
    const totalTokens = messages.reduce(
      (sum, m) => sum + (m.inputTokens ?? 0) + (m.outputTokens ?? 0),
      0
    );

    return { totalCost, totalTokens };
  },
});

export const getAllTimeStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { totalCost: 0, sessionCount: 0 };
    }

    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    const sessionIds = sessions.map((s) => s._id);

    const allMessages = await ctx.db.query("messages").collect();
    const messages = allMessages.filter((m) =>
      sessionIds.includes(m.sessionId)
    );

    const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
    const sessionCount = sessions.length;

    return { totalCost, sessionCount };
  },
});
