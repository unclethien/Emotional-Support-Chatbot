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
    // Word count metrics
    totalWords: v.optional(v.number()), // Total words in all messages
    userWords: v.optional(v.number()), // Words in user messages only
    avgWordsPerMessage: v.optional(v.number()), // Average words per user message
    // Engagement flags
    isHighEngagement: v.optional(v.boolean()), // True if meets engagement thresholds
  })
    .index("by_user", ["userId", "createdAt"])
    .index("by_created_at", ["createdAt"])
    .index("by_abandoned", ["isAbandoned"])
    .index("by_engagement", ["isHighEngagement"]),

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
    // Word count
    wordCount: v.optional(v.number()), // Number of words in this message
  })
    .index("by_session", ["sessionId", "createdAt"])
    .index("by_created_at", ["createdAt"]),

  // Character avatar images stored in Convex file storage
  characterImages: defineTable({
    characterId: v.string(), // "ellio"
    storageId: v.string(), // Convex storage ID
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_character", ["characterId"]),

  // Custom characters created by users
  customCharacters: defineTable({
    userId: v.string(), // User who created this character
    characterId: v.string(), // Unique ID for this custom character
    friendlyName: v.string(), // Display name (e.g., "Harry Potter", "Dragon")
    description: v.string(), // Short description for selection UI
    systemPrompt: v.string(), // Generated personality prompt for AI
    avatarUrl: v.string(), // Generated avatar image URL
    createdAt: v.number(),
    updatedAt: v.number(),
    // Generation cost tracking
    generationCost: v.optional(v.number()), // Total cost to generate this character
    personalityTokensUsed: v.optional(v.number()), // Tokens used for personality generation
    descriptionTokensUsed: v.optional(v.number()), // Tokens used for description generation
  })
    .index("by_user", ["userId", "createdAt"])
    .index("by_characterId", ["characterId"]),
});
