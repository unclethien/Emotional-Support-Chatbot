/**
 * API service for communicating with the backend
 */

import axios, { AxiosInstance } from "axios";
import type {
  ChatResponse,
  Session,
  UsageStats,
  Persona,
} from "@/types";

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || "/api",
      timeout: 60000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error("API Error:", error);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Send a chat message
   */
  async sendMessage(
    message: string,
    persona: Persona,
    sessionId?: string,
    history?: Array<{ role: string; content: string }>
  ): Promise<ChatResponse> {
    const response = await this.client.post<ChatResponse>("/chat/message", {
      message,
      persona,
      sessionId,
      history: history || [],
    });
    return response.data;
  }

  /**
   * Get all sessions
   */
  async getSessions(): Promise<Session[]> {
    const response = await this.client.get<{ sessions: Session[] }>(
      "/sessions"
    );
    return response.data.sessions;
  }

  /**
   * Get a specific session with messages
   */
  async getSession(sessionId: string): Promise<{
    id: string;
    messages: Array<{
      id: string;
      role: "user" | "assistant";
      content: string;
      createdAt: string;
      inputTokens?: number;
      outputTokens?: number;
      cost?: number;
    }>;
    metadata: {
      persona: Persona;
      createdAt: string;
      totalCost: number;
      totalTokens: number;
    };
  }> {
    const response = await this.client.get(`/sessions/${sessionId}`);
    return response.data;
  }

  /**
   * Delete a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    await this.client.delete(`/sessions/${sessionId}`);
  }

  /**
   * Export a session
   */
  async exportSession(sessionId: string): Promise<Blob> {
    const response = await this.client.get(`/sessions/${sessionId}/export`, {
      responseType: "blob",
    });
    return response.data;
  }

  /**
   * Get usage statistics
   */
  async getStats(): Promise<UsageStats> {
    const response = await this.client.get<{
      today: { cost: number; tokens: number; sessions: number };
      allTime: { cost: number; sessions: number; totalMessages: number };
    }>("/stats/all");

    return {
      currentSession: {
        cost: 0,
        inputTokens: 0,
        outputTokens: 0,
      },
      today: response.data.today,
      allTime: response.data.allTime,
    };
  }

  /**
   * Get session statistics
   */
  async getSessionStats(sessionId: string): Promise<{
    cost: number;
    inputTokens: number;
    outputTokens: number;
  }> {
    const response = await this.client.get(`/stats/session/${sessionId}`);
    return response.data;
  }
}

export default new ApiService();
