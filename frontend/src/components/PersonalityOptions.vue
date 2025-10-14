<template>
  <div
    v-show="chatStore.customPersonalityEnabled"
    class="p-4 space-y-3 border-b"
  >
    <h3 class="text-sm font-medium mb-3">Choose Your Companion</h3>

    <RadioGroup
      :model-value="chatStore.currentPersona"
      @update:model-value="selectPersonality"
      class="space-y-2"
    >
      <Card
        v-for="persona in personalities"
        :key="persona.id"
        class="cursor-pointer transition-all hover:border-primary"
        :class="{
          'border-primary bg-primary/5':
            chatStore.currentPersona === persona.id,
        }"
        @click="selectPersonality(persona.id)"
      >
        <div class="flex items-start gap-3 p-3">
          <RadioGroupItem :value="persona.id" :id="persona.id" />
          <div class="flex-1">
            <label
              :for="persona.id"
              class="flex items-center gap-2 cursor-pointer"
            >
              <span class="text-xl">{{ persona.emoji }}</span>
              <span class="font-medium">{{ persona.name }}</span>
            </label>
            <p class="text-xs text-muted-foreground mt-1">
              {{ persona.description }}
            </p>
          </div>
        </div>
      </Card>
    </RadioGroup>
  </div>
</template>

<script setup lang="ts">
import { useChatStore } from "@/stores/chat";
import RadioGroup from "@/components/ui/RadioGroup.vue";
import RadioGroupItem from "@/components/ui/RadioGroupItem.vue";
import Card from "@/components/ui/Card.vue";
import type { Persona, PersonalityOption } from "@/types";

const chatStore = useChatStore();

const personalities: PersonalityOption[] = [
  {
    id: "friendly",
    emoji: "🤗",
    name: "Friendly and Supportive",
    description:
      "A warm companion who listens with empathy and offers gentle guidance",
  },
  {
    id: "calm",
    emoji: "🧘",
    name: "Calm and Reflective",
    description: "A mindful presence that creates space for self-discovery",
  },
  {
    id: "motivational",
    emoji: "⚡",
    name: "Energetic and Motivational",
    description: "An uplifting guide who helps you recognize your strengths",
  },
];

const selectPersonality = (persona: string) => {
  chatStore.setPersonality(persona as Persona);
};
</script>
