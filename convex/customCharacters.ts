import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";

const PERSONALITY_GENERATION_PROMPT = `You are a helpful assistant that creates therapeutic personality profiles for an emotional support chatbot.

The user will describe a character they want to talk to (e.g., "Harry Potter", "a wise dragon", "a kind grandmother").

Your task is to create a therapeutic personality system prompt for that character that:
1. Maintains the core personality traits and speaking style of the requested character
2. Adapts it for emotional support and therapeutic conversations
3. Makes them warm, empathetic, and supportive
4. Ensures they stay in character while providing genuine emotional support
5. Follows conversational, natural language (not clinical/robotic)

IMPORTANT GUIDELINES:
- The character should talk like a real person/being, using natural conversation
- They should acknowledge feelings and validate emotions
- They should ask thoughtful follow-up questions
- They should stay true to their character's personality
- They should provide emotional support through ongoing relationships rather than isolated sessions
- They should remember past conversations and build deeper bonds over time

Format your response as a system prompt that starts with "You are [character name]..." and includes:
- Core personality traits adapted for therapy
- How they talk (conversational style)
- How they provide emotional support
- Natural conversation techniques
- What they're here for (emotional support)
- What they're not here for (medical advice, emergencies, etc.)

Keep the prompt detailed but natural. Make it feel like the character genuinely cares and wants to help.`;

const DESCRIPTION_GENERATION_PROMPT = `Given the following character name/description, create a short 1-2 sentence description suitable for a character selection UI.

The description should:
- Capture the essence of the character
- Mention their supportive nature
- Be warm and inviting
- Be around 20-30 words

Just return the description text, nothing else.`;

// Action: Generate personality prompt and description using Gemini 2.5 Flash
export const generatePersonality = action({
  args: {
    characterDescription: v.string(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY as string | undefined;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY environment variable is not set");
    }

    try {
      // Generate system prompt
      const promptResponse = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://emotional-support-chatbot.com",
            "X-Title": "Emotional Support Chatbot",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: PERSONALITY_GENERATION_PROMPT },
              {
                role: "user",
                content: `Create a therapeutic personality for: ${args.characterDescription}`,
              },
            ],
            temperature: 0.8,
            max_tokens: 2000,
          }),
        }
      );

      if (!promptResponse.ok) {
        const errorText = await promptResponse.text();
        throw new Error(
          `Failed to generate personality prompt: ${promptResponse.status} ${errorText}`
        );
      }

      const promptData = await promptResponse.json();
      const systemPrompt = promptData.choices?.[0]?.message?.content ?? "";
      const personalityTokens = promptData.usage?.total_tokens ?? 0;
      const personalityPromptTokens = promptData.usage?.prompt_tokens ?? 0;
      const personalityCompletionTokens = promptData.usage?.completion_tokens ?? 0;

      // Generate description
      const descResponse = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://emotional-support-chatbot.com",
            "X-Title": "Emotional Support Chatbot",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: DESCRIPTION_GENERATION_PROMPT },
              {
                role: "user",
                content: `Character: ${args.characterDescription}`,
              },
            ],
            temperature: 0.7,
            max_tokens: 100,
          }),
        }
      );

      if (!descResponse.ok) {
        const errorText = await descResponse.text();
        throw new Error(
          `Failed to generate description: ${descResponse.status} ${errorText}`
        );
      }

      const descData = await descResponse.json();
      const description = descData.choices?.[0]?.message?.content ?? "";
      const descriptionTokens = descData.usage?.total_tokens ?? 0;
      const descriptionPromptTokens = descData.usage?.prompt_tokens ?? 0;
      const descriptionCompletionTokens = descData.usage?.completion_tokens ?? 0;

      // Calculate cost for Gemini 2.5 Flash
      // Pricing: $0.0000003/prompt token, $0.0000025/completion token
      const personalityCost =
        personalityPromptTokens * 0.0000003 +
        personalityCompletionTokens * 0.0000025;
      const descriptionCost =
        descriptionPromptTokens * 0.0000003 +
        descriptionCompletionTokens * 0.0000025;
      const totalCost = personalityCost + descriptionCost;

      return {
        systemPrompt: systemPrompt.trim(),
        description: description.trim(),
        personalityTokensUsed: personalityTokens,
        descriptionTokensUsed: descriptionTokens,
        generationCost: totalCost,
      };
    } catch (error) {
      console.error("Error generating personality:", error);
      throw error;
    }
  },
});

// Action: Generate avatar image using Gemini 2.5 Flash image generation
export const generateAvatar = action({
  args: {
    characterDescription: v.string(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY as string | undefined;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY environment variable is not set");
    }

    try {
      // Generate an image prompt optimized for avatars
      const promptResponse = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://emotional-support-chatbot.com",
            "X-Title": "Emotional Support Chatbot",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "user",
                content: `Create a detailed image prompt for an avatar of: ${args.characterDescription}.

The prompt should:
- Describe a friendly, warm, and approachable portrait
- Specify "digital art style, professional quality"
- Mention "kind expression, welcoming demeanor"
- Include "circular avatar composition, centered subject"
- Be suitable for an emotional support chatbot
- Be 1-2 sentences maximum

Just return the image prompt, nothing else.`,
              },
            ],
            temperature: 0.7,
            max_tokens: 150,
          }),
        }
      );

      if (!promptResponse.ok) {
        const errorText = await promptResponse.text();
        throw new Error(
          `Failed to generate image prompt: ${promptResponse.status} ${errorText}`
        );
      }

      const promptData = await promptResponse.json();
      const imagePrompt = promptData.choices?.[0]?.message?.content ?? "";

      // For now, we'll use a placeholder service or generate a simple avatar
      // In production, you'd integrate with an actual image generation API
      // Using a placeholder service that generates avatars based on text
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(args.characterDescription)}`;

      return {
        avatarUrl,
        imagePrompt: imagePrompt.trim(),
      };
    } catch (error) {
      console.error("Error generating avatar:", error);
      throw error;
    }
  },
});

// Mutation: Create a custom character
export const createCustomCharacter = mutation({
  args: {
    characterDescription: v.string(),
    friendlyName: v.string(),
    description: v.string(),
    systemPrompt: v.string(),
    avatarUrl: v.string(),
    generationCost: v.optional(v.number()),
    personalityTokensUsed: v.optional(v.number()),
    descriptionTokensUsed: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Generate a unique character ID
    const characterId = `custom_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const customCharacterId = await ctx.db.insert("customCharacters", {
      userId: identity.subject,
      characterId,
      friendlyName: args.friendlyName,
      description: args.description,
      systemPrompt: args.systemPrompt,
      avatarUrl: args.avatarUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      generationCost: args.generationCost,
      personalityTokensUsed: args.personalityTokensUsed,
      descriptionTokensUsed: args.descriptionTokensUsed,
    });

    return { customCharacterId, characterId };
  },
});

// Query: Get all custom characters for the current user
export const getCustomCharacters = query({
  args: {},
  handler: async (ctx) => {
    try {
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) {
        return [];
      }

      const characters = await ctx.db
        .query("customCharacters")
        .withIndex("by_user", (q) => q.eq("userId", identity.subject))
        .order("desc")
        .collect();

      return characters;
    } catch (error) {
      console.error("Error fetching custom characters:", error);
      return [];
    }
  },
});

// Query: Get a specific custom character by characterId
export const getCustomCharacter = query({
  args: { characterId: v.string() },
  handler: async (ctx, args) => {
    try {
      const character = await ctx.db
        .query("customCharacters")
        .withIndex("by_characterId", (q) => q.eq("characterId", args.characterId))
        .first();

      return character;
    } catch (error) {
      console.error("Error fetching custom character:", error);
      return null;
    }
  },
});

// Mutation: Delete a custom character
export const deleteCustomCharacter = mutation({
  args: { characterId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const character = await ctx.db
      .query("customCharacters")
      .withIndex("by_characterId", (q) => q.eq("characterId", args.characterId))
      .first();

    if (!character || character.userId !== identity.subject) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(character._id);
  },
});
