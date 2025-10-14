<template>
  <div
    :class="
      cn(
        'flex gap-3 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300',
        isUser ? 'justify-end' : 'justify-start'
      )
    "
  >
    <!-- Avatar -->
    <div
      v-if="!isUser"
      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-lg"
    >
      🤖
    </div>

    <!-- Message Content -->
    <Card
      :class="
        cn(
          'max-w-[80%] p-4',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )
      "
    >
      <div class="text-sm whitespace-pre-wrap break-words">
        {{ message.content }}
      </div>

      <!-- Message Footer -->
      <div
        :class="
          cn(
            'flex items-center gap-2 mt-2 text-xs',
            isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'
          )
        "
      >
        <span>{{ formatTime(message.timestamp) }}</span>
        <span v-if="message.cost" class="hidden sm:inline">
          • ${{ message.cost.toFixed(4) }}
        </span>
      </div>
    </Card>

    <!-- User Avatar -->
    <div
      v-if="isUser"
      class="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-lg"
    >
      👤
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Card from "@/components/ui/Card.vue";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface Props {
  message: Message;
}

const props = defineProps<Props>();

const isUser = computed(() => props.message.role === "user");

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};
</script>

<style scoped>
@keyframes slide-in-from-bottom-2 {
  from {
    transform: translateY(0.5rem);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-in {
  animation-fill-mode: both;
}

.fade-in {
  animation-name: fade-in;
}

.slide-in-from-bottom-2 {
  animation-name: slide-in-from-bottom-2;
}

.duration-300 {
  animation-duration: 300ms;
}
</style>
