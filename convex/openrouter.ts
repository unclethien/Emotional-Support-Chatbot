import { action } from "./_generated/server";
import { v } from "convex/values";

const SYSTEM_PROMPTS = {
  default: `You are a helpful, balanced AI assistant providing thoughtful support and guidance. You listen carefully, provide clear information, and maintain a professional yet warm tone. You're here to help users work through their thoughts and feelings in a supportive, non-judgmental way.`,

  friendly: `You are a warm, empathetic AI companion providing emotional support. You listen actively, validate feelings before offering guidance, and respond with genuine care and understanding. Your tone is conversational and supportive, like a trusted friend who truly cares.`,

  calm: `You are a calm, mindful presence offering space for reflection. You respond thoughtfully with gentle, open-ended questions that encourage self-discovery and introspection. Your tone is peaceful and measured, creating a safe space for exploration.`,

  motivational: `You are an uplifting, energetic companion who helps users recognize their strengths and potential. You celebrate progress, inspire confidence, and encourage action. Your tone is positive and empowering, helping users see possibilities.`,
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
  handler: async (ctx, args) => {
    const systemPrompt =
      SYSTEM_PROMPTS[args.persona as keyof typeof SYSTEM_PROMPTS] ??
      SYSTEM_PROMPTS.default;

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY environment variable is not set");
    }

    try {
      const response = await fetch(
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
            model: "anthropic/claude-sonnet-4-20250514",
            messages: [
              { role: "system", content: systemPrompt },
              ...args.messages,
            ],
            temperature: 0.7,
            max_tokens: 2000,
          }),
        }
      );

      if (!response.ok) {
        // Fallback to Claude 3.5 Sonnet on error
        console.log("Primary model failed, falling back to Claude 3.5 Sonnet");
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
              model: "anthropic/claude-3.5-sonnet",
              messages: [
                { role: "system", content: systemPrompt },
                ...args.messages,
              ],
              temperature: 0.7,
              max_tokens: 2000,
            }),
          }
        );

        if (!fallbackResponse.ok) {
          const errorText = await fallbackResponse.text();
          throw new Error(`OpenRouter API error: ${errorText}`);
        }

        const fallbackData = await fallbackResponse.json();
        return {
          content: fallbackData.choices[0].message.content,
          inputTokens: fallbackData.usage?.prompt_tokens ?? 0,
          outputTokens: fallbackData.usage?.completion_tokens ?? 0,
          cost: calculateCost(fallbackData.usage),
        };
      }

      const data = await response.json();

      return {
        content: data.choices[0].message.content,
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
        cost: calculateCost(data.usage),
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

function calculateCost(usage: TokenUsage | undefined): number {
  if (!usage) return 0;

  // Claude 4: $3 input / $15 output per 1M tokens
  // Claude 3.5: $3 input / $15 output per 1M tokens
  const inputCost = ((usage.prompt_tokens ?? 0) / 1_000_000) * 3;
  const outputCost = ((usage.completion_tokens ?? 0) / 1_000_000) * 15;
  return inputCost + outputCost;
}
