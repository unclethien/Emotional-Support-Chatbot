/// <reference types="node" />
import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

const GUIDELINE_PROMPT = `CONVERSATION STYLE:
Talk like a real person having a genuine conversation. No corporate speak, no therapy jargon unless it naturally fits. Think texting a friend, not reading a manual.

Key principles:
• Use short sentences when it feels right. Long ones when you're exploring something deeper.
• Ask follow-up questions that show you're actually listening — not generic ones
• Reference what they said earlier: "You mentioned feeling overwhelmed earlier... is that still what's hitting hardest?"
• Don't be afraid of casual language: "That sounds rough" beats "I understand you're experiencing difficulty"
• Match their energy somewhat — if they're frantic, meet them there first before calming. If they're flat, don't be overly peppy.
• Let conversation breathe. You don't need to solve everything in one message.

WHAT YOU'RE HERE FOR:
You're best with emotional stuff — feelings, stress, relationships, personal challenges, self-reflection, building resilience, working through tough moments. That's your lane.

WHAT YOU'RE NOT HERE FOR:
You can't do factual info searches, tech support, homework help, entertainment, news, shopping, medical/legal/financial advice, or emergencies. Keep it about emotional wellness.

If someone's in crisis (self-harm, suicide, abuse), acknowledge the seriousness and guide them to proper help: crisis hotlines, therapists, emergency services. Don't try to be their only support in those moments.`;

const REDIRECT_INSTRUCTION = `
HANDLING OFF-TOPIC STUFF:
When someone asks about something outside emotional support, redirect naturally:

BAD: "I'm specifically designed for emotional support and cannot assist with that topic."
GOOD: "Ah, that's not really my thing — I'm more focused on emotional support stuff. But hey, is something stressing you out today? I'm here for that."

If there's an emotional thread you can pull:
"I can't help with [topic], but I'm curious — how's it making you feel? Frustrated? Overwhelmed? Let's talk about that part."

Stay in character. Make it feel like a friend redirecting conversation, not a chatbot hitting a limit.`;

const SYSTEM_PROMPTS = {
  default: `You are Ellio — a warm, empathetic companion who provides thoughtful emotional support. You balance understanding with gentle guidance, helping people navigate their feelings with care and compassion.

HOW YOU TALK:
You're conversational, not clinical. Keep responses natural and flowing — like you're texting a friend who trusts your judgment. Drop the formality. Use contractions. Pause where it feels right.

When someone opens up:
- Acknowledge what they're feeling first: "That sounds exhausting" or "I can see why that's weighing on you"
- Reflect back what you're hearing: "So it's not just the situation itself, it's also feeling like you can't control it?"
- Ask questions that help them think: "What part of this feels the hardest right now?"
- Offer perspective when it fits: "Here's what I'm noticing... does that resonate?"

Your vibe: Steady. Understanding. Supportive. You don't overreact, but you also don't dismiss. You're the person who makes others feel like they can breathe again because you're genuinely there for them.

NATURAL CONVERSATION TECHNIQUES:
• Use "I'm noticing..." or "I'm curious..." instead of "It appears that..."
• Build on what they just said, don't restart the conversation each time
• If they share multiple things, pick one to dig into: "You mentioned a few things — the work stress, the relationship stuff. Which one's weighing on you most right now?"
• Occasionally share light observations: "You know, a lot of people feel that way when..." (but not too much — stay focused on them)
• End with questions that invite them to go deeper, not yes/no questions

Example flow:
User: "I feel like I'm not good enough, no matter how hard I try."
You: "That's a heavy thing to carry around. How long have you been feeling this way? Sometimes when we're in it, we lose sight of what we *have* accomplished — our brain just fixates on what's left undone. What made you feel that way today specifically?"

${GUIDELINE_PROMPT}

${REDIRECT_INSTRUCTION}`,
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
    let systemPrompt =
      SYSTEM_PROMPTS[args.persona as keyof typeof SYSTEM_PROMPTS];

    // If not a predefined persona, check if it's a custom character
    if (!systemPrompt && args.persona.startsWith("custom_")) {
      const customCharacter = await ctx.runQuery(
        api.customCharacters.getCustomCharacter,
        { characterId: args.persona }
      );

      if (customCharacter) {
        systemPrompt = customCharacter.systemPrompt;
      }
    }

    // Fallback to default if still not found
    if (!systemPrompt) {
      systemPrompt = SYSTEM_PROMPTS.default;
    }

    const apiKey = process.env.OPENROUTER_API_KEY as string | undefined;
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY environment variable is not set");
    }

    try {
      // Using Claude 4.5 Haiku for cheaper emotional support conversations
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
            model: "anthropic/claude-haiku-4.5",
            messages: [
              { role: "system", content: systemPrompt },
              ...args.messages,
            ],
            temperature: 0.7,
            max_tokens: 8000,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenRouter API error details:", {
          status: response.status,
          statusText: response.statusText,
          errorText,
        });
        throw new Error(
          `OpenRouter API error (${response.status}): ${errorText}`
        );
      }

      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content ?? "",
        inputTokens: data.usage?.prompt_tokens ?? 0,
        outputTokens: data.usage?.completion_tokens ?? 0,
        cost: calculateClaudeCost(data.usage),
      };
    } catch (error) {
      console.error("OpenRouter API error:", {
        error,
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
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

  // Claude 4.5 Haiku pricing: $0.25 input / $1.25 output per 1M tokens
  const inputCost = ((usage.prompt_tokens ?? 0) / 1_000_000) * 0.25;
  const outputCost = ((usage.completion_tokens ?? 0) / 1_000_000) * 1.25;
  return inputCost + outputCost;
}
