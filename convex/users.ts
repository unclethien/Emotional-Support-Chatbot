// User management functions
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create or update user profile on login
export const upsertUser = mutation({
  args: {
    userId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    picture: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Validate that userId is not empty
    if (!args.userId || !args.email) {
      throw new Error("userId and email are required");
    }

    // Check if user exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (existingUser) {
      // Update last login time and profile data
      await ctx.db.patch(existingUser._id, {
        lastLoginAt: Date.now(),
        email: args.email,
        name: args.name,
        picture: args.picture,
      });
      return existingUser._id;
    } else {
      // Create new user with default "user" role
      return await ctx.db.insert("users", {
        userId: args.userId,
        email: args.email,
        name: args.name,
        picture: args.picture,
        role: "user",
        createdAt: Date.now(),
        lastLoginAt: Date.now(),
      });
    }
  },
});

// Get user profile
export const getUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
  },
});

// Check if current user is admin
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return false;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    return user?.role === "admin";
  },
});

// Promote user to admin (admin only)
export const promoteToAdmin = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Check if current user is admin
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (currentUser?.role !== "admin") {
      throw new Error("Unauthorized - admin only");
    }

    // Find target user
    const targetUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!targetUser) {
      throw new Error("User not found");
    }

    // Promote to admin
    await ctx.db.patch(targetUser._id, { role: "admin" });
    return { success: true, userId: args.userId };
  },
});

// Demote admin to user (admin only)
export const demoteToUser = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Check if current user is admin
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (currentUser?.role !== "admin") {
      throw new Error("Unauthorized - admin only");
    }

    // Prevent self-demotion
    if (args.userId === identity.subject) {
      throw new Error("Cannot demote yourself");
    }

    // Find target user
    const targetUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!targetUser) {
      throw new Error("User not found");
    }

    // Demote to user
    await ctx.db.patch(targetUser._id, { role: "user" });
    return { success: true, userId: args.userId };
  },
});

// Get all users with role info (admin only)
export const getAllUsersWithRoles = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Check if current user is admin
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (currentUser?.role !== "admin") {
      throw new Error("Unauthorized - admin only");
    }

    // Get all users
    const users = await ctx.db.query("users").collect();

    return users.map((user) => ({
      _id: user._id,
      userId: user.userId,
      email: user.email,
      name: user.name,
      picture: user.picture,
      role: user.role,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    }));
  },
});
