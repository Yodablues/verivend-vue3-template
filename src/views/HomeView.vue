<script setup lang="ts">
import { useCounterStore } from '@/stores/counterStore';
import { Button } from '@/components/ui/button';

const counter = useCounterStore();
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
    <h1 class="text-4xl font-bold">Vue 3 Template</h1>
    <p class="text-muted-foreground">A starter template with Vue 3, TypeScript, and Tailwind CSS</p>

    <div class="flex items-center gap-4">
      <Button
        variant="outline"
        @click="counter.decrement()"
        >-</Button
      >
      <span class="text-2xl font-semibold tabular-nums">{{ counter.count }}</span>
      <Button
        variant="outline"
        @click="counter.increment()"
        >+</Button
      >
    </div>

    <p class="text-muted-foreground text-sm">Double: {{ counter.doubleCount }}</p>

    <Button
      variant="ghost"
      size="sm"
      @click="counter.reset()"
      >Reset</Button
    >
  </main>
</template>
