import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // User profiles with role-based access control
  users: defineTable({
    userId: v.string(), // Auth0 user ID
    email: v.string(),
    name: v.optional(v.string()),
    picture: v.optional(v.string()), // Auth0 profile picture
    role: v.union(v.literal("user"), v.literal("admin")),
    createdAt: v.number(),
    lastLoginAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  sessions: defineTable({
    userId: v.string(),
    createdAt: v.number(),
    persona: v.string(),
    updatedAt: v.number(),
    // Session analytics
    messageCount: v.optional(v.number()), // Total messages in session
    userMessageCount: v.optional(v.number()), // User messages only
    assistantMessageCount: v.optional(v.number()), // Assistant messages only
    durationMs: v.optional(v.number()), // Session duration in milliseconds
    lastActivityAt: v.optional(v.number()), // Last message timestamp
    isAbandoned: v.optional(v.boolean()), // True if user quit early
    averageSentiment: v.optional(v.number()), // Average sentiment score (-1 to 1)
    engagementScore: v.optional(v.number()), // Engagement depth (0-100)
  })
    .index("by_user", ["userId", "createdAt"])
    .index("by_created_at", ["createdAt"])
    .index("by_abandoned", ["isAbandoned"]),

  messages: defineTable({
    sessionId: v.id("sessions"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    cost: v.optional(v.number()),
    createdAt: v.number(),
    // Sentiment analysis
    sentiment: v.optional(v.number()), // -1 (negative) to 1 (positive)
    sentimentLabel: v.optional(v.string()), // "positive", "neutral", "negative"
  })
    .index("by_session", ["sessionId", "createdAt"])
    .index("by_created_at", ["createdAt"]),
});
