<template>
  <div id="app" class="min-h-screen bg-background text-foreground">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useChatStore } from "@/stores/chat";
import { useSessionStore } from "@/stores/session";

const chatStore = useChatStore();
const sessionStore = useSessionStore();

onMounted(() => {
  // Load settings from localStorage
  chatStore.loadSettings();

  // Fetch initial data
  sessionStore.fetchSessions();
  sessionStore.fetchStats();
});
</script>
