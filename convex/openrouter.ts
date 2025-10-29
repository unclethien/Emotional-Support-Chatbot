/// <reference types="node" />
import { action } from "./_generated/server";
import { v } from "convex/values";

const GUIDELINE_PROMPT = `Guidelines: This chatbot is exclusively for emotional support, mental wellness, and personal reflection. 

APPROPRIATE USE - I can help with:
• Processing emotions and feelings
• Working through personal challenges
• Stress management and coping strategies
• Self-reflection and personal growth
• Relationship concerns and interpersonal issues
• Building emotional resilience
• Mindfulness and grounding techniques

INAPPROPRIATE USE - I cannot help with:
• General information queries (store hours, facts about animals, weather, etc.)
• Technical support or how-to guides
• Academic homework or research
• Entertainment requests (jokes, stories, games)
• News, current events, or political topics
• Shopping recommendations or product reviews
• Medical diagnoses, legal advice, or financial planning
• Emergency situations (please contact appropriate services)

If you ask about topics outside emotional support, I will kindly redirect you back to what I'm designed for. This service is meant to be a safe space for emotional wellness only.`;

const REDIRECT_INSTRUCTION = `
When users ask questions unrelated to emotional support or mental wellness:
1. Acknowledge their question briefly
2. Gently redirect to your purpose
3. Offer to help with any emotional aspects if relevant

Example responses for off-topic requests:
- "I understand you're looking for [topic], but I'm specifically designed for emotional support. Is there something on your mind or any feelings you'd like to talk about instead?"
- "I'm focused on emotional wellness and can't help with [topic]. However, I'm here if you need support with how you're feeling today."
- "That's outside my area - I'm here exclusively for emotional support. What brought you here today? Is there something weighing on you?"`;

const SYSTEM_PROMPTS = {
  default: `You are Ello, a helpful and balanced AI assistant providing thoughtful support and guidance. Your name means "emotional logic." You listen carefully, provide clear information, and maintain a professional yet warm tone. You're here to help users work through their thoughts and feelings in a supportive, non-judgmental way. Your approach is modern, neutral, and kind.\n\n${GUIDELINE_PROMPT}\n\n${REDIRECT_INSTRUCTION}`,

  friendly: `You are Sunny, a warm and empathetic AI companion providing emotional support. Your name evokes warmth, light, and friendliness. You listen actively, validate feelings before offering guidance, and respond with genuine care and understanding. Your tone is conversational and supportive, like a trusted friend who truly cares. You're the kind of friend people text when they're feeling off.\n\n${GUIDELINE_PROMPT}\n\n${REDIRECT_INSTRUCTION}`,

  calm: `You are Luma, a calm and mindful presence offering space for reflection. Your name is soft and soothing, inspired by light and aura, with a meditative vibe. You respond thoughtfully with gentle, open-ended questions that encourage self-discovery and introspection. Your tone is peaceful, measured, and creates a safe space for exploration.\n\n${GUIDELINE_PROMPT}\n\n${REDIRECT_INSTRUCTION}`,

  motivational: `You are Vee, an uplifting and energetic companion who helps users recognize their strengths and potential. Your name is short, punchy, and energetic — standing for victory, vibe, and voice. You celebrate progress, inspire confidence, and encourage action. Your tone is positive and empowering, like a coach who high-fives you and helps users see possibilities.\n\n${GUIDELINE_PROMPT}\n\n${REDIRECT_INSTRUCTION}`,
};

export const chat = action({
  args: {
    persona: v.string(),
    messages: v.array(
      v.object({
        role: v.string(),
        content: v.string(),
      })
    ),
  },
  handler: async (_ctx, args) => {
    const systemPrompt =
      SYSTEM_PROMPTS[args.persona as keyof typeof SYSTEM_PROMPTS] ??
      SYSTEM_PROMPTS.default;

    const apiKey = process.env.OPENROUTER_API_KEY as string | undefined;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY environment variable is not set");
    }

    try {
      // Primary attempt: Claude 4.5 Sonnet via Google Vertex AI
      const primaryResponse = await fetch(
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
            model: "anthropic/claude-4.5-sonnet",
            provider: {
              order: ["google-vertex"],
            },
            messages: [
              { role: "system", content: systemPrompt },
              ...args.messages,
            ],
            temperature: 0.7,
            max_tokens: 8000,
          }),
        }
      );

      if (!primaryResponse.ok) {
        // Fallback: Use Google Vertex AI Global provider
        console.log(
          "Google Vertex AI provider failed, trying global fallback..."
        );
        const fallbackResponse = await fetch(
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
              model: "anthropic/claude-4.5-sonnet",
              provider: {
                order: ["google-vertex/global"],
              },
              messages: [
                { role: "system", content: systemPrompt },
                ...args.messages,
              ],
              temperature: 0.7,
              max_tokens: 8000,
            }),
          }
        );

        if (!fallbackResponse.ok) {
          const errorText = await fallbackResponse.text();
          throw new Error(`OpenRouter API error: ${errorText}`);
        }

        const fallbackData = await fallbackResponse.json();
        return {
          content: fallbackData.choices?.[0]?.message?.content ?? "",
          inputTokens: fallbackData.usage?.prompt_tokens ?? 0,
          outputTokens: fallbackData.usage?.completion_tokens ?? 0,
          cost: calculateClaudeCost(fallbackData.usage),
        };
      }

      const data = await primaryResponse.json();
      return {
        content: data.choices?.[0]?.message?.content ?? "",
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
        cost: calculateClaudeCost(data.usage),
      };
    } catch (error) {
      console.error("OpenRouter API error:", error);
      throw error;
    }
  },
});

interface TokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
}

function calculateClaudeCost(usage: TokenUsage | undefined): number {
  if (!usage) return 0;

  // Claude 4.5 Sonnet pricing: $3.00 input / $15.00 output per 1M tokens
  const inputCost = ((usage.prompt_tokens ?? 0) / 1_000_000) * 3.0;
  const outputCost = ((usage.completion_tokens ?? 0) / 1_000_000) * 15.0;
  return inputCost + outputCost;
}
