/**
 * Session store - manages session history and usage statistics
 */

import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Session, UsageStats } from "@/types";
import api from "@/services/api";
import { useChatStore } from "./chat";

export const useSessionStore = defineStore("session", () => {
  // State
  const sessions = ref<Session[]>([]);
  const currentSessionStats = ref({
    cost: 0,
    inputTokens: 0,
    outputTokens: 0,
  });
  const stats = ref<UsageStats>({
    currentSession: {
      cost: 0,
      inputTokens: 0,
      outputTokens: 0,
    },
    today: {
      cost: 0,
      tokens: 0,
      sessions: 0,
    },
    allTime: {
      cost: 0,
      sessions: 0,
      totalMessages: 0,
    },
  });
  const isLoading = ref(false);

  // Computed
  const totalCost = computed(() => stats.value.allTime.cost);
  const todayCost = computed(() => stats.value.today.cost);
  const todayTokens = computed(() => stats.value.today.tokens);
  const sessionCount = computed(() => stats.value.allTime.sessions);

  /**
   * Fetch all sessions
   */
  const fetchSessions = async () => {
    isLoading.value = true;
    try {
      sessions.value = await api.getSessions();
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Fetch usage statistics
   */
  const fetchStats = async () => {
    try {
      stats.value = await api.getStats();
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  /**
   * Update current session usage
   */
  const updateCurrentSessionUsage = (
    tokens: { input: number; output: number },
    cost: number
  ) => {
    currentSessionStats.value.inputTokens += tokens.input;
    currentSessionStats.value.outputTokens += tokens.output;
    currentSessionStats.value.cost += cost;

    stats.value.currentSession = { ...currentSessionStats.value };
  };

  /**
   * Reset current session stats
   */
  const resetCurrentSessionStats = () => {
    currentSessionStats.value = {
      cost: 0,
      inputTokens: 0,
      outputTokens: 0,
    };
    stats.value.currentSession = { ...currentSessionStats.value };
  };

  /**
   * Load current session stats
   */
  const loadCurrentSessionStats = async (sessionId: string) => {
    try {
      const sessionStats = await api.getSessionStats(sessionId);
      currentSessionStats.value = sessionStats;
      stats.value.currentSession = { ...sessionStats };
    } catch (err) {
      console.error("Failed to load session stats:", err);
    }
  };

  /**
   * Create new session
   */
  const createNewSession = () => {
    const chatStore = useChatStore();
    chatStore.clearSession();
    resetCurrentSessionStats();
  };

  /**
   * Delete a session
   */
  const deleteSession = async (sessionId: string) => {
    try {
      await api.deleteSession(sessionId);
      sessions.value = sessions.value.filter((s) => s.id !== sessionId);

      // If deleted session was current, clear it
      const chatStore = useChatStore();
      if (chatStore.sessionId === sessionId) {
        chatStore.clearSession();
        resetCurrentSessionStats();
      }

      // Refresh stats
      await fetchStats();
    } catch (err) {
      console.error("Failed to delete session:", err);
      throw err;
    }
  };

  /**
   * Export usage report
   */
  const exportUsageReport = () => {
    const report = {
      exportDate: new Date().toISOString(),
      statistics: {
        today: stats.value.today,
        allTime: stats.value.allTime,
      },
      sessions: sessions.value,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `usage-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return {
    // State
    sessions,
    currentSessionStats,
    stats,
    isLoading,
    // Computed
    totalCost,
    todayCost,
    todayTokens,
    sessionCount,
    // Actions
    fetchSessions,
    fetchStats,
    updateCurrentSessionUsage,
    resetCurrentSessionStats,
    loadCurrentSessionStats,
    createNewSession,
    deleteSession,
    exportUsageReport,
  };
});
