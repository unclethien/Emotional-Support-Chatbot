import { query } from "./_generated/server";
import { v } from "convex/values";

export const getCurrentSessionStats = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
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
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_created_at")
      .filter((q) => q.gte(q.field("createdAt"), startOfDay.getTime()))
      .collect();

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
    const sessions = await ctx.db.query("sessions").collect();
    const messages = await ctx.db.query("messages").collect();

    const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
    const sessionCount = sessions.length;

    return { totalCost, sessionCount };
  },
});
