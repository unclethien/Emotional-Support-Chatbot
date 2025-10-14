<template>
  <div class="space-y-4 p-4 border-b">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-2xl">🎨</span>
        <label class="text-sm font-medium">Custom Personalities</label>
      </div>
      <Switch
        :checked="chatStore.customPersonalityEnabled"
        @update:checked="handleToggle"
      />
    </div>

    <!-- Default personality display when OFF -->
    <div
      v-if="!chatStore.customPersonalityEnabled"
      class="text-sm text-muted-foreground"
    >
      <Card class="p-3 bg-muted/50">
        <div class="flex items-center gap-2">
          <span>🤖</span>
          <span>Default Assistant</span>
        </div>
        <p class="text-xs mt-1">Balanced and professional companion</p>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useChatStore } from "@/stores/chat";
import Switch from "@/components/ui/Switch.vue";
import Card from "@/components/ui/Card.vue";

const chatStore = useChatStore();

const handleToggle = (enabled: boolean) => {
  chatStore.toggleCustomPersonality(enabled);
};
</script>
