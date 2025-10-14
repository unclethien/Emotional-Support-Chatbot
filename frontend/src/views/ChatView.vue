<template>
  <div class="h-screen flex overflow-hidden">
    <!-- Desktop Sidebar (hidden on mobile) -->
    <aside class="hidden lg:block w-80 flex-shrink-0">
      <SessionSidebar />
    </aside>

    <!-- Main Chat Area -->
    <main class="flex-1 flex flex-col">
      <ChatInterface
        :show-mobile-menu-button="true"
        @open-menu="isMobileMenuOpen = true"
      />
    </main>

    <!-- Mobile Sidebar (Sheet/Drawer) -->
    <Sheet v-model:open="isMobileMenuOpen">
      <SheetContent side="left" class="w-80 p-0">
        <SessionSidebar @close="isMobileMenuOpen = false" />
      </SheetContent>
    </Sheet>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import SessionSidebar from "@/components/SessionSidebar.vue";
import ChatInterface from "@/components/ChatInterface.vue";
import { Sheet, SheetContent } from "@/components/ui/sheet";

const isMobileMenuOpen = ref(false);
</script>

<style scoped></style>
