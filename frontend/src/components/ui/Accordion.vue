<script setup lang="ts">
import { AccordionRoot } from "radix-vue";
import { type HTMLAttributes } from "vue";

interface Props {
  type?: "single" | "multiple";
  collapsible?: boolean;
  defaultValue?: string | string[];
  modelValue?: string | string[];
  disabled?: boolean;
  dir?: "ltr" | "rtl";
  orientation?: "vertical" | "horizontal";
  class?: HTMLAttributes["class"];
}

const props = withDefaults(defineProps<Props>(), {
  type: "single",
});

const emits = defineEmits<{
  "update:modelValue": [value: string | string[]];
}>();
</script>

<template>
  <AccordionRoot
    v-bind="props"
    @update:model-value="emits('update:modelValue', $event)"
  >
    <slot />
  </AccordionRoot>
</template>
