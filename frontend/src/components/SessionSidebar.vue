<template>
  <div class="h-full flex flex-col bg-card border-r">
    <!-- Header -->
    <div class="p-4 border-b">
      <h2 class="text-lg font-semibold mb-3">💬 Therapeutic Chat</h2>
      <Button class="w-full" @click="createNewSession">
        <Plus class="w-4 h-4 mr-2" />
        New Chat
      </Button>
    </div>

    <!-- Personality Toggle -->
    <PersonalityToggle />

    <!-- Personality Options -->
    <PersonalityOptions />

    <!-- Model Usage Section -->
    <ModelUsageSection />

    <!-- Session History -->
    <div class="flex-1 overflow-hidden flex flex-col">
      <div class="p-4 border-b">
        <h3 class="text-sm font-semibold">Session History</h3>
      </div>

      <ScrollArea class="flex-1">
        <div class="p-4 space-y-2">
          <Card
            v-for="session in sessionStore.sessions"
            :key="session.id"
            class="p-3 cursor-pointer hover:bg-accent transition-colors"
            :class="{ 'border-primary': chatStore.sessionId === session.id }"
            @click="loadSession(session.id)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <Badge variant="outline" class="text-xs">
                    {{ getPersonaEmoji(session.persona) }}
                  </Badge>
                  <Badge variant="secondary" class="text-xs">
                    ${{ session.totalCost.toFixed(3) }}
                  </Badge>
                </div>
                <p class="text-sm truncate text-muted-foreground">
                  {{ session.preview || "New conversation" }}
                </p>
                <p class="text-xs text-muted-foreground mt-1">
                  {{ formatDate(session.createdAt) }}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                class="h-8 w-8 flex-shrink-0"
                @click.stop="deleteSession(session.id)"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
            </div>
          </Card>

          <div
            v-if="sessionStore.sessions.length === 0"
            class="text-center py-8 text-muted-foreground text-sm"
          >
            No sessions yet. Start a new chat!
          </div>
        </div>
      </ScrollArea>
    </div>

    <!-- Footer -->
    <div class="p-4 border-t space-y-2">
      <Button
        variant="outline"
        class="w-full"
        @click="clearCurrentSession"
        :disabled="!chatStore.sessionId"
      >
        <Trash2 class="w-4 h-4 mr-2" />
        Clear Current
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useChatStore } from "@/stores/chat";
import { useSessionStore } from "@/stores/session";
import Button from "@/components/ui/Button.vue";
import Card from "@/components/ui/Card.vue";
import Badge from "@/components/ui/Badge.vue";
import ScrollArea from "@/components/ui/ScrollArea.vue";
import PersonalityToggle from "@/components/PersonalityToggle.vue";
import PersonalityOptions from "@/components/PersonalityOptions.vue";
import ModelUsageSection from "@/components/ModelUsageSection.vue";
import { Plus, Trash2 } from "lucide-vue-next";
import type { Persona } from "@/types";

// Emits
const emit = defineEmits<{
  close: [];
}>();

const chatStore = useChatStore();
const sessionStore = useSessionStore();

onMounted(() => {
  sessionStore.fetchSessions();
  sessionStore.fetchStats();
});

const createNewSession = () => {
  sessionStore.createNewSession();
};

const loadSession = async (id: string) => {
  try {
    await chatStore.loadSession(id);
    await sessionStore.loadCurrentSessionStats(id);
    emit("close"); // Close mobile menu after loading session
  } catch (error) {
    console.error("Failed to load session:", error);
  }
};

const deleteSession = async (id: string) => {
  if (confirm("Are you sure you want to delete this session?")) {
    try {
      await sessionStore.deleteSession(id);
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  }
};

const clearCurrentSession = () => {
  if (confirm("Are you sure you want to clear the current session?")) {
    sessionStore.createNewSession();
  }
};

const getPersonaEmoji = (persona: Persona): string => {
  const emojis = {
    default: "🤖",
    friendly: "🤗",
    calm: "🧘",
    motivational: "⚡",
  };
  return emojis[persona];
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
</script>
