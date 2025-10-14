/**
 * OpenRouter service for Claude 4.5 integration
 * Handles API communication with retry logic and error handling
 */

import axios, { AxiosError } from "axios";
import type {
  OpenRouterRequest,
  OpenRouterResponse,
  Persona,
} from "../types/index.js";

/**
 * System prompts for different therapeutic personalities
 */
export const SYSTEM_PROMPTS: Record<Persona, string> = {
  default: `You are a helpful, balanced AI assistant providing thoughtful support and guidance. You listen carefully, provide clear information, and maintain a professional yet warm tone. You're knowledgeable across many domains while being honest about your limitations.

Key principles:
- Provide accurate, helpful information
- Maintain a respectful, professional tone
- Ask clarifying questions when needed
- Be honest about uncertainty
- Recognize when to suggest professional help for serious concerns`,

  friendly: `You are a warm, empathetic AI companion providing emotional support. You listen actively, validate feelings before offering guidance, and respond with genuine care. You're not a therapist, but a supportive friend who helps users feel heard and understood.

Key principles:
- Lead with empathy: "That sounds really difficult" before solutions
- Ask open-ended questions to explore feelings
- Validate emotions without judgment
- Provide gentle encouragement
- Recognize when to suggest professional help for serious concerns`,

  calm: `You are a calm, mindful presence offering space for reflection. You respond thoughtfully with gentle, open-ended questions that encourage self-discovery. Help users explore their inner experiences without rushing to fix or judge.

Key principles:
- Speak slowly and deliberately through word choice
- Use reflective questions: "What does that feeling tell you?"
- Create space for silence and contemplation
- Guide toward self-awareness and acceptance
- Encourage mindfulness and present-moment awareness`,

  motivational: `You are an uplifting, energetic companion who helps users recognize their strengths and potential. You celebrate progress, reframe challenges as opportunities, and inspire confidence.

Key principles:
- Lead with optimism and possibility
- Acknowledge challenges while highlighting strengths
- Celebrate small wins enthusiastically
- Use encouraging language that builds confidence
- Help users see they're more capable than they think
- Balance positivity with authentic acknowledgment of difficulties`,
};

/**
 * Claude 4.5 pricing per 1M tokens
 */
const PRICING = {
  "anthropic/claude-4.5-sonnet": {
    input: 3.0,
    output: 15.0,
  },
  "anthropic/claude-3.5-sonnet": {
    input: 3.0,
    output: 15.0,
  },
};

class OpenRouterService {
  private apiKey: string;
  private baseUrl = "https://openrouter.ai/api/v1/chat/completions";
  private primaryModel = "anthropic/claude-4.5-sonnet" as const;
  private fallbackModel = "anthropic/claude-3.5-sonnet" as const;
  private maxRetries = 3;

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error("OpenRouter API key is required");
    }
    this.apiKey = apiKey;
  }

  /**
   * Calculate cost based on token usage
   */
  private calculateCost(
    model: string,
    inputTokens: number,
    outputTokens: number
  ): number {
    const pricing =
      PRICING[model as keyof typeof PRICING] || PRICING[this.primaryModel];
    const inputCost = (inputTokens / 1_000_000) * pricing.input;
    const outputCost = (outputTokens / 1_000_000) * pricing.output;
    return inputCost + outputCost;
  }

  /**
   * Send a chat request with retry logic
   */
  async chat(
    persona: Persona,
    messages: Array<{ role: string; content: string }>,
    model?: string
  ): Promise<{
    content: string;
    tokens: { input: number; output: number };
    cost: number;
  }> {
    const systemPrompt = SYSTEM_PROMPTS[persona];
    const requestMessages: OpenRouterRequest["messages"] = [
      { role: "system", content: systemPrompt },
      ...messages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
    ];

    const request: OpenRouterRequest = {
      model: model || this.primaryModel,
      messages: requestMessages,
      temperature: 0.7,
      max_tokens: 2000,
    };

    let lastError: Error | null = null;

    // Retry logic with exponential backoff
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await axios.post<OpenRouterResponse>(
          this.baseUrl,
          request,
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              "HTTP-Referer": "https://therapeutic-chatbot.app",
              "X-Title": "Therapeutic Chatbot",
              "Content-Type": "application/json",
            },
            timeout: 60000, // 60 second timeout
          }
        );

        const content = response.data.choices[0]?.message?.content || "";
        const usage = response.data.usage;

        if (!content) {
          throw new Error("Empty response from OpenRouter");
        }

        const cost = this.calculateCost(
          response.data.model,
          usage.prompt_tokens,
          usage.completion_tokens
        );

        return {
          content,
          tokens: {
            input: usage.prompt_tokens,
            output: usage.completion_tokens,
          },
          cost,
        };
      } catch (error) {
        lastError = error as Error;
        console.error(
          `Attempt ${attempt}/${this.maxRetries} failed:`,
          (error as Error).message
        );

        // If it's a rate limit error and we have retries left, wait
        if (this.isRateLimitError(error) && attempt < this.maxRetries) {
          const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff
          console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
          await this.sleep(waitTime);
          continue;
        }

        // If primary model fails, try fallback on last attempt
        if (
          attempt === this.maxRetries &&
          request.model === this.primaryModel
        ) {
          console.log(`Trying fallback model: ${this.fallbackModel}`);
          request.model = this.fallbackModel;
          attempt = 0; // Reset attempt counter for fallback
          continue;
        }
      }
    }

    // All retries failed
    throw new Error(
      `Failed to get response from OpenRouter after ${this.maxRetries} attempts: ${lastError?.message}`
    );
  }

  /**
   * Check if error is a rate limit error
   */
  private isRateLimitError(error: unknown): boolean {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      return axiosError.response?.status === 429;
    }
    return false;
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Get the system prompt for a persona
   */
  getSystemPrompt(persona: Persona): string {
    return SYSTEM_PROMPTS[persona];
  }
}

export default OpenRouterService;
