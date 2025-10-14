<script setup lang="ts">
import { RadioGroupRoot } from "radix-vue";
import { type HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";

interface Props {
  defaultValue?: string;
  modelValue?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  orientation?: "horizontal" | "vertical";
  dir?: "ltr" | "rtl";
  loop?: boolean;
  class?: HTMLAttributes["class"];
}

const props = withDefaults(defineProps<Props>(), {
  orientation: "vertical",
});

const emits = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>

<template>
  <RadioGroupRoot
    v-bind="props"
    :class="cn('grid gap-2', props.class)"
    @update:model-value="emits('update:modelValue', $event)"
  >
    <slot />
  </RadioGroupRoot>
</template>
