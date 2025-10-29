import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Generate an upload URL for character images
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Save character image metadata after upload
 */
export const saveCharacterImage = mutation({
  args: {
    characterId: v.string(), // "kaito", "haruto", "hinami", "riku"
    storageId: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if character image already exists
    const existing = await ctx.db
      .query("characterImages")
      .withIndex("by_character", (q) => q.eq("characterId", args.characterId))
      .first();

    if (existing) {
      // Update existing
      await ctx.db.patch(existing._id, {
        storageId: args.storageId,
        updatedAt: Date.now(),
      });
      return existing._id;
    } else {
      // Create new
      return await ctx.db.insert("characterImages", {
        characterId: args.characterId,
        storageId: args.storageId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Get character image URL
 */
export const getCharacterImageUrl = query({
  args: {
    characterId: v.string(),
  },
  handler: async (ctx, args) => {
    const image = await ctx.db
      .query("characterImages")
      .withIndex("by_character", (q) => q.eq("characterId", args.characterId))
      .first();

    if (!image) {
      return null;
    }

    return await ctx.storage.getUrl(image.storageId);
  },
});

/**
 * Get all character image URLs
 */
export const getAllCharacterImages = query({
  args: {},
  handler: async (ctx) => {
    const images = await ctx.db.query("characterImages").collect();

    const imageUrls: Record<string, string | null> = {};

    for (const image of images) {
      const url = await ctx.storage.getUrl(image.storageId);
      imageUrls[image.characterId] = url;
    }

    return imageUrls;
  },
});
