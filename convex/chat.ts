import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";

// Query: Get all messages for a session
export const getMessages = query({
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

    return await ctx.db
      .query("messages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("asc")
      .collect();
  },
});

// Mutation: Create a new session
export const createSession = mutation({
  args: {
    persona: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const sessionId = await ctx.db.insert("sessions", {
      userId: identity.subject,
      createdAt: Date.now(),
      persona: args.persona,
      updatedAt: Date.now(),
    });
    return sessionId;
  },
});

// Mutation: Add user message
export const addUserMessage = mutation({
  args: {
    sessionId: v.id("sessions"),
    content: v.string(),
  },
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

    const messageId = await ctx.db.insert("messages", {
      sessionId: args.sessionId,
      role: "user",
      content: args.content,
      createdAt: Date.now(),
    });

    // Update session timestamp
    await ctx.db.patch(args.sessionId, {
      updatedAt: Date.now(),
    });

    // Update session analytics
    await ctx.scheduler.runAfter(0, internal.analytics.updateSessionAnalytics, {
      sessionId: args.sessionId,
    });

    return messageId;
  },
});

// Mutation: Add assistant message
export const addAssistantMessage = mutation({
  args: {
    sessionId: v.id("sessions"),
    content: v.string(),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    cost: v.optional(v.number()),
  },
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

    const messageId = await ctx.db.insert("messages", {
      sessionId: args.sessionId,
      role: "assistant",
      content: args.content,
      inputTokens: args.inputTokens,
      outputTokens: args.outputTokens,
      cost: args.cost,
      createdAt: Date.now(),
    });

    // Update session timestamp
    await ctx.db.patch(args.sessionId, {
      updatedAt: Date.now(),
    });

    // Update session analytics
    await ctx.scheduler.runAfter(0, internal.analytics.updateSessionAnalytics, {
      sessionId: args.sessionId,
    });

    return messageId;
  },
});

// Query: Get all sessions for the current user
export const getSessions = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();

    // Get first message and stats for each session
    const sessionsWithData = await Promise.all(
      sessions.map(async (session) => {
        const messages = await ctx.db
          .query("messages")
          .withIndex("by_session", (q) => q.eq("sessionId", session._id))
          .collect();

        const totalCost = messages.reduce((sum, m) => sum + (m.cost ?? 0), 0);
        const firstMessage =
          messages.find((m) => m.role === "user")?.content ?? "";

        return {
          _id: session._id,
          createdAt: session.createdAt,
          persona: session.persona,
          messageCount: messages.length,
          totalCost,
          preview: firstMessage.slice(0, 100),
        };
      })
    );

    return sessionsWithData;
  },
});

// Mutation: Delete a session
export const deleteSession = mutation({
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

    // Delete all messages
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    for (const message of messages) {
      await ctx.db.delete(message._id);
    }

    // Delete session
    await ctx.db.delete(args.sessionId);
  },
});
