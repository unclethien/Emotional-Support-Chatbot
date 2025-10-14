<template>
  <div class="border-b">
    <Accordion type="single" collapsible class="w-full">
      <AccordionItem value="usage">
        <AccordionTrigger class="px-4 py-3 hover:no-underline">
          <div class="flex items-center justify-between w-full pr-2">
            <div class="flex items-center gap-2">
              <span class="text-lg">💰</span>
              <span class="text-sm font-medium">Model Usage</span>
            </div>
            <Badge variant="secondary" class="text-xs">
              ${{ sessionStore.totalCost.toFixed(3) }}
            </Badge>
          </div>
        </AccordionTrigger>

        <AccordionContent class="px-4 pb-4 space-y-3">
          <!-- Current Session -->
          <Card class="p-3">
            <h4 class="text-xs font-semibold mb-2 text-muted-foreground">
              CURRENT SESSION
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Cost:</span>
                <span class="font-mono"
                  >${{ sessionStore.currentSessionStats.cost.toFixed(4) }}</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Input tokens:</span>
                <span class="font-mono">{{
                  sessionStore.currentSessionStats.inputTokens.toLocaleString()
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Output tokens:</span>
                <span class="font-mono">{{
                  sessionStore.currentSessionStats.outputTokens.toLocaleString()
                }}</span>
              </div>
            </div>
          </Card>

          <!-- Today's Usage -->
          <Card class="p-3">
            <h4 class="text-xs font-semibold mb-2 text-muted-foreground">
              TODAY
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Total cost:</span>
                <span class="font-mono"
                  >${{ sessionStore.todayCost.toFixed(2) }}</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Total tokens:</span>
                <span class="font-mono">{{
                  sessionStore.todayTokens.toLocaleString()
                }}</span>
              </div>
            </div>
          </Card>

          <!-- All-Time Stats -->
          <Card class="p-3">
            <h4 class="text-xs font-semibold mb-2 text-muted-foreground">
              ALL TIME
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Total cost:</span>
                <span class="font-mono"
                  >${{ sessionStore.totalCost.toFixed(2) }}</span
                >
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Sessions:</span>
                <span class="font-mono">{{ sessionStore.sessionCount }}</span>
              </div>
            </div>
          </Card>

          <!-- Export Button -->
          <Button
            variant="outline"
            size="sm"
            class="w-full"
            @click="exportUsage"
          >
            <Download class="w-4 h-4 mr-2" />
            Export Usage Report
          </Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  </div>
</template>

<script setup lang="ts">
import { useSessionStore } from "@/stores/session";
import Accordion from "@/components/ui/Accordion.vue";
import AccordionItem from "@/components/ui/AccordionItem.vue";
import AccordionTrigger from "@/components/ui/AccordionTrigger.vue";
import AccordionContent from "@/components/ui/AccordionContent.vue";
import Badge from "@/components/ui/Badge.vue";
import Card from "@/components/ui/Card.vue";
import Button from "@/components/ui/Button.vue";
import { Download } from "lucide-vue-next";

const sessionStore = useSessionStore();

const exportUsage = () => {
  sessionStore.exportUsageReport();
};
</script>
