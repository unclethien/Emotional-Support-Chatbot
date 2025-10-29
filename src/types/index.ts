import type { Id } from "../../convex/_generated/dataModel";

export interface Message {
  _id: Id<"messages">;
  sessionId: Id<"sessions">;
  role: "user" | "assistant";
  content: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number;
  createdAt: number;
}

export interface Session {
  _id: Id<"sessions">;
  createdAt: number;
  persona: string;
  updatedAt: number;
}

export interface SessionWithData extends Session {
  messageCount: number;
  totalCost: number;
  preview: string;
}

export type Persona = "default" | "friendly" | "calm" | "motivational";

export interface PersonalityOption {
  id: Persona;
  avatar: string; // Fallback URL (public folder)
  characterId: string; // ID to fetch from Convex storage
  name: string;
  friendlyName: string;
  description: string;
}

export interface UsageStats {
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

export interface TodayStats {
  totalCost: number;
  totalTokens: number;
}

export interface AllTimeStats {
  totalCost: number;
  sessionCount: number;
}
