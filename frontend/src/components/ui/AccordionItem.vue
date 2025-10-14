<script setup lang="ts">
import { AccordionItem } from "radix-vue";
import { type HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  disabled?: boolean;
  class?: HTMLAttributes["class"];
}

const props = defineProps<Props>();
</script>

<template>
  <AccordionItem v-bind="props" :class="cn('border-b', props.class)">
    <slot />
  </AccordionItem>
</template>
