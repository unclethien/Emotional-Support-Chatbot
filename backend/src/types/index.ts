/**
 * TypeScript type definitions for the therapeutic chatbot backend
 */

export type Persona = "default" | "friendly" | "calm" | "motivational";

export interface Message {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number;
  createdAt: string;
}

export interface Session {
  id: string;
  createdAt: string;
  updatedAt: string;
  persona: Persona;
}

export interface SessionWithStats extends Session {
  messageCount: number;
  totalCost: number;
  preview: string;
}

export interface ChatRequest {
  sessionId?: string;
  persona: Persona;
  message: string;
  history: Array<{ role: string; content: string }>;
}

export interface ChatResponse {
  sessionId: string;
  message: string;
  tokens: {
    input: number;
    output: number;
  };
  cost: number;
  timestamp: string;
}

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenRouterRequest {
  model: string;
  messages: OpenRouterMessage[];
  temperature: number;
  max_tokens: number;
}

export interface OpenRouterResponse {
  id: string;
  model: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface UsageStats {
  currentSession: {
    cost: number;
    inputTokens: number;
    outputTokens: number;
  };
  today: {
    cost: number;
    tokens: number;
    sessions: number;
  };
  allTime: {
    cost: number;
    sessions: number;
    totalMessages: number;
  };
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}
