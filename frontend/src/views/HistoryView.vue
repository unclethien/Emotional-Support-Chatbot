<template>
  <div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-6">Session History</h1>

    <div class="grid gap-4">
      <Card
        v-for="session in sessionStore.sessions"
        :key="session.id"
        class="p-6"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-2">
              <Badge>{{ session.persona }}</Badge>
              <Badge variant="secondary"
                >${{ session.totalCost.toFixed(3) }}</Badge
              >
              <span class="text-sm text-muted-foreground">
                {{ session.messageCount }} messages
              </span>
            </div>
            <p class="text-muted-foreground mb-2">
              {{ session.preview || "No messages yet" }}
            </p>
            <p class="text-xs text-muted-foreground">
              {{ new Date(session.createdAt).toLocaleString() }}
            </p>
          </div>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              @click="viewSession(session.id)"
            >
              View
            </Button>
            <Button
              variant="destructive"
              size="sm"
              @click="deleteSession(session.id)"
            >
              Delete
            </Button>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSessionStore } from "@/stores/session";
import { useChatStore } from "@/stores/chat";
import Card from "@/components/ui/Card.vue";
import Badge from "@/components/ui/Badge.vue";
import Button from "@/components/ui/Button.vue";

const router = useRouter();
const sessionStore = useSessionStore();
const chatStore = useChatStore();

onMounted(() => {
  sessionStore.fetchSessions();
});

const viewSession = async (id: string) => {
  await chatStore.loadSession(id);
  router.push("/");
};

const deleteSession = async (id: string) => {
  if (confirm("Are you sure?")) {
    await sessionStore.deleteSession(id);
  }
};
</script>
