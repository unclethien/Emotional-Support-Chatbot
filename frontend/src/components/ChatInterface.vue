<template>
  <div
    class="h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted/20"
  >
    <!-- Header -->
    <header class="border-b bg-card/50 backdrop-blur-sm">
      <div
        class="container mx-auto px-4 py-4 flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <!-- Hamburger Menu Button (mobile only) -->
          <Button
            v-if="showMobileMenuButton"
            variant="ghost"
            size="icon"
            class="lg:hidden"
            @click="$emit('open-menu')"
          >
            <Menu class="h-5 w-5" />
          </Button>

          <h1
            class="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent"
          >
            Therapeutic Chatbot
          </h1>
          <Badge
            v-if="chatStore.currentPersona !== 'default'"
            variant="outline"
            class="hidden sm:inline-flex"
          >
            {{ getPersonaName(chatStore.currentPersona) }}
          </Badge>
        </div>
        <div class="flex items-center gap-2">
          <Button variant="ghost" size="icon" @click="toggleDarkMode">
            <Moon v-if="!isDark" class="h-5 w-5" />
            <Sun v-else class="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <div class="flex-1 overflow-hidden">
      <ScrollArea class="h-full" ref="scrollArea">
        <div class="container max-w-4xl mx-auto px-4 py-8">
          <!-- Welcome Message -->
          <div v-if="!chatStore.hasMessages" class="text-center py-8 md:py-12">
            <div class="text-5xl md:text-6xl mb-4">🤖</div>
            <h2 class="text-xl md:text-2xl font-semibold mb-2 px-4">
              Welcome to Your Therapeutic Companion
            </h2>
            <p class="text-muted-foreground mb-6 px-4">
              I'm here to listen, support, and guide you. Share what's on your
              mind.
            </p>
            <div class="flex flex-wrap gap-2 justify-center px-4">
              <Button
                variant="outline"
                size="sm"
                class="text-xs md:text-sm"
                @click="sendSuggestion('How are you feeling today?')"
              >
                How are you feeling today?
              </Button>
              <Button
                variant="outline"
                size="sm"
                class="text-xs md:text-sm"
                @click="sendSuggestion('I need someone to talk to')"
              >
                I need someone to talk to
              </Button>
              <Button
                variant="outline"
                size="sm"
                class="text-xs md:text-sm"
                @click="sendSuggestion('Tell me about yourself')"
              >
                Tell me about yourself
              </Button>
            </div>
          </div>

          <!-- Messages -->
          <div v-else class="space-y-4">
            <MessageBubble
              v-for="message in chatStore.messages"
              :key="message.id"
              :message="message"
            />

            <!-- Typing Indicator -->
            <div v-if="chatStore.isLoading" class="flex justify-start">
              <Card class="max-w-[80%] p-4 bg-muted">
                <TypingIndicator />
              </Card>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="chatStore.error" class="mt-4">
            <Card class="p-4 bg-destructive/10 border-destructive">
              <p class="text-sm text-destructive">{{ chatStore.error }}</p>
            </Card>
          </div>
        </div>
      </ScrollArea>
    </div>

    <!-- Input Area -->
    <div class="border-t bg-card/50 backdrop-blur-sm">
      <div class="container max-w-4xl mx-auto px-4 py-3 md:py-4">
        <form @submit.prevent="handleSend" class="flex gap-2">
          <div class="flex-1 relative">
            <Input
              v-model="inputMessage"
              placeholder="Type your message..."
              :disabled="chatStore.isLoading"
              :maxlength="1000"
              class="pr-16 text-sm md:text-base"
            />
            <div
              class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
            >
              {{ inputMessage.length }}/1000
            </div>
          </div>
          <Button
            type="submit"
            :disabled="!inputMessage.trim() || chatStore.isLoading"
            size="lg"
            class="px-3 md:px-4"
          >
            <Send class="h-4 w-4" />
          </Button>
        </form>

        <!-- Quick Actions -->
        <div v-if="chatStore.hasMessages" class="flex gap-2 mt-2 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            class="text-xs"
            @click="regenerate"
            :disabled="chatStore.isLoading || chatStore.messages.length < 2"
          >
            <RotateCcw class="h-3 w-3 mr-1" />
            <span class="hidden sm:inline">Regenerate</span>
            <span class="sm:hidden">Regen</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            class="text-xs"
            @click="exportChat"
            :disabled="!chatStore.sessionId"
          >
            <Download class="h-3 w-3 mr-1" />
            Export
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from "vue";
import { useChatStore } from "@/stores/chat";
import { useSessionStore } from "@/stores/session";
import Button from "@/components/ui/Button.vue";
import Input from "@/components/ui/Input.vue";
import Card from "@/components/ui/Card.vue";
import Badge from "@/components/ui/Badge.vue";
import ScrollArea from "@/components/ui/ScrollArea.vue";
import MessageBubble from "@/components/MessageBubble.vue";
import TypingIndicator from "@/components/TypingIndicator.vue";
import { Send, RotateCcw, Download, Moon, Sun, Menu } from "lucide-vue-next";
import type { Persona } from "@/types";

// Props
defineProps<{
  showMobileMenuButton?: boolean;
}>();

// Emits
defineEmits<{
  "open-menu": [];
}>();

const chatStore = useChatStore();
const sessionStore = useSessionStore();
const inputMessage = ref("");
const scrollArea = ref<any>(null);
const isDark = ref(false);

const handleSend = async () => {
  if (!inputMessage.value.trim() || chatStore.isLoading) return;

  const message = inputMessage.value;
  inputMessage.value = "";

  try {
    await chatStore.sendMessage(message);

    // Update usage stats
    const lastMessage = chatStore.messages[chatStore.messages.length - 1];
    if (lastMessage.tokens && lastMessage.cost) {
      sessionStore.updateCurrentSessionUsage(
        lastMessage.tokens,
        lastMessage.cost
      );
    }

    // Scroll to bottom
    await nextTick();
    scrollToBottom();

    // Refresh stats
    sessionStore.fetchStats();
  } catch (error) {
    console.error("Failed to send message:", error);
  }
};

const sendSuggestion = (text: string) => {
  inputMessage.value = text;
  handleSend();
};

const regenerate = async () => {
  try {
    await chatStore.regenerateLastMessage();
    await nextTick();
    scrollToBottom();
  } catch (error) {
    console.error("Failed to regenerate:", error);
  }
};

const exportChat = async () => {
  try {
    await chatStore.exportSession();
  } catch (error) {
    console.error("Failed to export:", error);
  }
};

const scrollToBottom = () => {
  // Scroll to bottom logic
  if (scrollArea.value) {
    const viewport = scrollArea.value.$el.querySelector(
      "[data-radix-scroll-area-viewport]"
    );
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }
};

const toggleDarkMode = () => {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle("dark");
};

const getPersonaName = (persona: Persona): string => {
  const names = {
    default: "Default",
    friendly: "🤗 Friendly",
    calm: "🧘 Calm",
    motivational: "⚡ Motivational",
  };
  return names[persona];
};

// Auto-scroll when new messages arrive
watch(
  () => chatStore.messages.length,
  async () => {
    await nextTick();
    scrollToBottom();
  }
);
</script>
