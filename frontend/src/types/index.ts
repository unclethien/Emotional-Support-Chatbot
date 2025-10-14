/**
 * TypeScript type definitions for the frontend
 */

export type Persona = "default" | "friendly" | "calm" | "motivational";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  tokens?: {
    input: number;
    output: number;
  };
  cost?: number;
}

export interface Session {
  id: string;
  createdAt: string;
  updatedAt: string;
  persona: Persona;
  messageCount: number;
  totalCost: number;
  preview: string;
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

export interface PersonalityOption {
  id: Persona;
  emoji: string;
  name: string;
  description: string;
}
