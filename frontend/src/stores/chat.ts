/**
 * Chat store - manages chat state and messages
 */

import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Message, Persona } from "@/types";
import api from "@/services/api";

export const useChatStore = defineStore("chat", () => {
  // State
  const messages = ref<Message[]>([]);
  const isLoading = ref(false);
  const customPersonalityEnabled = ref(false);
  const currentPersona = ref<Persona>("default");
  const sessionId = ref<string | null>(null);
  const error = ref<string | null>(null);

  // Computed
  const hasMessages = computed(() => messages.value.length > 0);
  const lastMessage = computed(() => messages.value[messages.value.length - 1]);

  /**
   * Load settings from localStorage
   */
  const loadSettings = () => {
    const saved = localStorage.getItem("customPersonalityEnabled");
    customPersonalityEnabled.value = saved === "true";

    const savedPersona = localStorage.getItem("selectedPersona");
    if (savedPersona && customPersonalityEnabled.value) {
      currentPersona.value = savedPersona as Persona;
    } else {
      currentPersona.value = "default";
    }
  };

  /**
   * Toggle custom personality
   */
  const toggleCustomPersonality = (enabled: boolean) => {
    customPersonalityEnabled.value = enabled;
    localStorage.setItem("customPersonalityEnabled", String(enabled));

    if (!enabled) {
      currentPersona.value = "default";
      localStorage.setItem("selectedPersona", "default");
    }
  };

  /**
   * Set personality
   */
  const setPersonality = (persona: Persona) => {
    currentPersona.value = persona;
    localStorage.setItem("selectedPersona", persona);
  };

  /**
   * Send a message
   */
  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading.value) return;

    error.value = null;
    isLoading.value = true;

    // Add user message immediately
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    messages.value.push(userMessage);

    try {
      // Prepare history for API
      const history = messages.value
        .slice(0, -1) // Exclude the message we just added
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      // Send to API
      const response = await api.sendMessage(
        content,
        currentPersona.value,
        sessionId.value || undefined,
        history
      );

      // Update session ID if new
      if (!sessionId.value) {
        sessionId.value = response.sessionId;
      }

      // Add assistant response
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: response.message,
        timestamp: response.timestamp,
        tokens: response.tokens,
        cost: response.cost,
      };
      messages.value.push(assistantMessage);
    } catch (err: any) {
      error.value = err.response?.data?.message || "Failed to send message";
      // Remove the user message on error
      messages.value.pop();
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Load a session
   */
  const loadSession = async (id: string) => {
    isLoading.value = true;
    error.value = null;

    try {
      const session = await api.getSession(id);
      sessionId.value = id;
      currentPersona.value = session.metadata.persona;

      // Convert messages to our format
      messages.value = session.messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.createdAt,
        tokens:
          msg.inputTokens && msg.outputTokens
            ? { input: msg.inputTokens, output: msg.outputTokens }
            : undefined,
        cost: msg.cost,
      }));
    } catch (err: any) {
      error.value = err.response?.data?.message || "Failed to load session";
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Clear current session
   */
  const clearSession = () => {
    messages.value = [];
    sessionId.value = null;
    error.value = null;
  };

  /**
   * Regenerate last message
   */
  const regenerateLastMessage = async () => {
    if (messages.value.length < 2) return;

    // Remove last assistant message
    const lastMsg = messages.value.pop();
    if (lastMsg?.role !== "assistant") {
      if (lastMsg) messages.value.push(lastMsg);
      return;
    }

    // Get the last user message
    const lastUserMsg = messages.value[messages.value.length - 1];
    if (lastUserMsg?.role === "user") {
      // Remove it and resend
      messages.value.pop();
      await sendMessage(lastUserMsg.content);
    }
  };

  /**
   * Export session
   */
  const exportSession = async () => {
    if (!sessionId.value) return;

    try {
      const blob = await api.exportSession(sessionId.value);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `session-${sessionId.value}-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      error.value = err.response?.data?.message || "Failed to export session";
      throw err;
    }
  };

  return {
    // State
    messages,
    isLoading,
    customPersonalityEnabled,
    currentPersona,
    sessionId,
    error,
    // Computed
    hasMessages,
    lastMessage,
    // Actions
    loadSettings,
    toggleCustomPersonality,
    setPersonality,
    sendMessage,
    loadSession,
    clearSession,
    regenerateLastMessage,
    exportSession,
  };
});
