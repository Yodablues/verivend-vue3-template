---
name: vue3-patterns
description: "Vue 3 Composition API patterns with TypeScript. Use when creating components, working with props/emits, reactive state, composables, lifecycle hooks, or styling with Tailwind/shadcn-vue."
allowed-tools: Read, Grep, Glob
references: []
---

# Vue 3 Patterns

Comprehensive patterns for Vue 3 development using Composition API with TypeScript.

## Core Principles

**Composition API Exclusively**: NO Options API. All components use `<script setup lang="ts">`.

**TypeScript First**: All props, emits, state, and functions must be typed.

**Progressive Enhancement**: Start simple, add complexity only when needed.

## Quick Reference

### Component Structure Order (Enforced by ESLint)

```vue
<script setup lang="ts">
// 1. Imports
// 2. Props
// 3. Emits
// 4. Composables
// 5. Reactive state
// 6. Computed properties
// 7. Methods/functions
// 8. Lifecycle hooks
// 9. Watchers
</script>

<template>
  <!-- 2. Template -->
</template>

<style scoped>
  /* 3. Styles (minimal, prefer Tailwind) */
</style>
```

### SFC Block Order (Enforced by ESLint)

Vue SFCs must use this exact order: `<script>`, `<template>`, `<style>`. ESLint will fail if blocks are in wrong order.

---

## Props Pattern

```typescript
interface Props {
  title: string;
  count?: number;
  items: Item[];
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
  items: () => [],
});
```

### Compiler Macros (No Imports Needed)

`defineProps`, `defineEmits`, `withDefaults`, `defineModel`, `defineExpose`, and `defineSlots` are **Vue 3 compiler macros** automatically available in `<script setup>`. Do NOT import them from `vue`.

```typescript
// CORRECT - No imports needed for macros
<script setup lang="ts">
import { computed, ref } from 'vue'; // Only import runtime utilities

const props = defineProps<Props>();       // No import needed
const emit = defineEmits<{ click: [] }>(); // No import needed
</script>
```

### Props with Defaults

```typescript
interface Props {
  title?: string;
  count?: number;
  items?: Item[];
  config?: Config;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Default Title',
  count: 0,
  items: () => [],         // Functions for objects/arrays
  config: () => ({ theme: 'light', language: 'en' }),
});
```

### Union Type Props

```typescript
interface Props {
  status: 'active' | 'pending' | 'closed';
  size: 'sm' | 'md' | 'lg';
  variant: 'primary' | 'secondary' | 'outline';
}
```

---

## Emits Pattern

```typescript
const emit = defineEmits<{
  submit: [data: FormData];
  cancel: [];
  'update:modelValue': [value: string];
  'status-change': [oldStatus: string, newStatus: string];
}>();

// Usage
emit('submit', formData);
emit('update:modelValue', 'new value');
```

**Event Naming**: Use kebab-case for multi-word events (`status-change`, not `statusChange`).

---

## v-model Pattern

### Manual v-model (Legacy)

```typescript
interface Props {
  modelValue: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const internalValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});
```

### defineModel (Vue 3.4+ -- PREFERRED)

```typescript
// Single line replaces props + emit + computed
const modelValue = defineModel<string>({ default: '' });
```

**Performance**: `defineModel` eliminates 5-15ms reconciliation lag per keystroke compared to manual `:value` + `@input` patterns.

```typescript
// Named models for multiple v-models
const firstName = defineModel<string>('firstName', { default: '' });
const lastName = defineModel<string>('lastName', { default: '' });
```

### Writable Computed for Component Library Integration

Use writable computed to sync component library state (like Popover open state) with parent:

```typescript
const isOpen = computed({
  get: () => props.expanded,
  set: (value) => {
    if (value !== props.expanded) {
      emit('toggle');
    }
  },
});
```

```vue
<template>
  <Popover v-model:open="isOpen">
    <!-- Library controls open/close, parent stays in sync -->
  </Popover>
</template>
```

---

## Generic Type Parameters (IMPORTANT)

**Use `generic` attribute for components with typed data/slots**:

```vue
<script setup lang="ts" generic="T = unknown">
interface Props {
  items: T[];
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'item-clicked': [item: T, index: number];
}>();
</script>

<template>
  <slot
    v-for="(item, index) in items"
    :key="index"
    name="item"
    :item="item"
    :index="index"
  />
</template>
```

**Benefits**: Type-safe slot props, type-safe event payloads, reusable components for any data type.

**Always use `= unknown` as default** (never `= any`).

---

## Reactive State

### ref() vs reactive()

**Prefer `ref()` for most cases**. More flexible and works with primitives.

```typescript
import { ref, reactive, computed } from 'vue';

// Primitives
const count = ref(0);
const name = ref('');
const isLoading = ref(false);

// Objects (prefer ref<T> over reactive)
const item = ref<Item | null>(null);
const form = ref({ name: '', email: '' });

// Arrays
const items = ref<Item[]>([]);

// Computed
const displayName = computed(() => {
  return item.value?.name || 'Untitled';
});
```

**Rule of thumb**: Use `ref` for everything. Use `reactive` only for deeply nested objects where you want automatic unwrapping.

### toRefs() for Destructuring

```typescript
import { toRefs } from 'vue';

const props = defineProps<Props>();
const { title, count } = toRefs(props); // Preserves reactivity
```

### Loading State Pattern

```typescript
const isLoading = ref(false);
const error = ref<string | null>(null);
const data = ref<Data | null>(null);

const fetchData = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    const response = await api.getData();
    data.value = response.data;
  } catch (err) {
    error.value = 'Failed to load data';
  } finally {
    isLoading.value = false;
  }
};
```

---

## Lifecycle Hooks

```typescript
import { onMounted, onBeforeUnmount, onUpdated } from 'vue';

onMounted(async () => {
  await fetchData();
});

onBeforeUnmount(() => {
  cleanup();
});
```

---

## Watchers

### watch() -- Explicit Dependencies

```typescript
import { watch } from 'vue';

// Watch single source
watch(itemId, async (newId, oldId) => {
  const { data } = await getItem(newId);
  item.value = data.value;
});

// Watch multiple sources
watch([itemId, orgId], async ([newItemId, newOrgId]) => {
  await fetchData(newItemId, newOrgId);
});

// Watch getter
watch(() => route.params.id, async (newId) => {
  await fetchItem(newId as string);
});
```

### watchEffect() -- Automatic Dependencies

```typescript
import { watchEffect } from 'vue';

watchEffect(async () => {
  // Automatically re-runs when searchQuery changes
  const { data } = await search(searchQuery.value);
  results.value = data.value || [];
});
```

### Watch Options

```typescript
watch(itemId, handler, { immediate: true }); // Runs on mount
watch(form, handler, { deep: true });        // Watches nested properties
watch(count, handler, { flush: 'post' });    // After DOM updates
```

---

## Composables (Reusable Logic)

### Basic Composable

```typescript
// src/composables/useToggle.ts
import { ref } from 'vue';

export function useToggle(initialValue = false) {
  const isOpen = ref(initialValue);
  const toggle = () => { isOpen.value = !isOpen.value; };
  const open = () => { isOpen.value = true; };
  const close = () => { isOpen.value = false; };

  return { isOpen, toggle, open, close };
}
```

### Composable with Async Logic

```typescript
// src/composables/useItemData.ts
import { ref } from 'vue';
import type { Item } from '@/types/Item';

export function useItemData(itemId: string) {
  const item = ref<Item | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchItem = async () => {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await api.getItem(itemId);
      item.value = response.data;
    } catch (err) {
      error.value = 'An unexpected error occurred';
    } finally {
      isLoading.value = false;
    }
  };

  return { item, isLoading, error, fetchItem };
}
```

### Composable with Cleanup

```typescript
// src/composables/useInterval.ts
import { ref, onBeforeUnmount } from 'vue';

export function useInterval(callback: () => void, delay: number) {
  const intervalId = ref<number | null>(null);

  const start = () => {
    if (intervalId.value) return;
    intervalId.value = setInterval(callback, delay);
  };

  const stop = () => {
    if (intervalId.value) {
      clearInterval(intervalId.value);
      intervalId.value = null;
    }
  };

  onBeforeUnmount(() => stop());

  return { start, stop };
}
```

---

## Provide / Inject

### Typed Provide/Inject

```typescript
// src/types/injection-keys.ts
import type { InjectionKey, Ref } from 'vue';

export const ItemKey: InjectionKey<Ref<Item | null>> = Symbol('item');
export const UpdateItemKey: InjectionKey<(item: Item) => void> = Symbol('updateItem');

// Provider
provide(ItemKey, item);
provide(UpdateItemKey, updateItem);

// Consumer
const item = inject(ItemKey);
const updateItem = inject(UpdateItemKey);
```

---

## Template Patterns

### Conditional Rendering

```vue
<template>
  <div v-if="isLoading">Loading...</div>
  <div v-else-if="error">
    <p class="text-destructive">{{ error }}</p>
  </div>
  <div v-else-if="item">
    <h2>{{ item.name }}</h2>
  </div>
  <div v-else>No data available</div>
</template>
```

### List Rendering

```vue
<template>
  <div v-if="items.length === 0">No items found</div>
  <div v-else>
    <div v-for="item in items" :key="item.id">
      {{ item.name }}
    </div>
  </div>
</template>
```

### Event Handling

```vue
<template>
  <button @click="handleClick">Click Me</button>
  <form @submit.prevent="handleSubmit">
    <button type="submit">Submit</button>
  </form>
  <button @click.stop="handleInnerClick">Won't Bubble</button>
  <input @keyup.enter="handleSubmit" @keyup.esc="handleCancel" />
</template>
```

---

## Slots

### Named Slots

```vue
<!-- Card.vue -->
<template>
  <div class="card">
    <slot name="header">Default Header</slot>
    <slot>Default Body</slot>
    <slot name="footer">Default Footer</slot>
  </div>
</template>

<!-- Usage -->
<Card>
  <template #header><h2>Custom Header</h2></template>
  <p>Main content</p>
  <template #footer><Button>Save</Button></template>
</Card>
```

### Scoped Slots

```vue
<!-- DataList.vue -->
<template>
  <div v-for="item in items" :key="item.id">
    <slot :item="item" :index="index">{{ item.name }}</slot>
  </div>
</template>

<!-- Usage -->
<DataList :items="items">
  <template #default="{ item, index }">
    <strong>{{ index + 1 }}. {{ item.name }}</strong>
  </template>
</DataList>
```

### Slot Existence Checking

```vue
<template>
  <div v-if="$slots.header">
    <slot name="header" />
  </div>
</template>
```

---

## Template Refs

```typescript
const inputRef = ref<HTMLInputElement | null>(null);
const childRef = ref<InstanceType<typeof ChildComponent> | null>(null);

onMounted(() => {
  inputRef.value?.focus();
});
```

---

## Async Components

```typescript
import { defineAsyncComponent } from 'vue';

const HeavyComponent = defineAsyncComponent(() =>
  import('./HeavyComponent.vue')
);
```

---

## Style Conventions

### Tailwind Utility-First

Use Tailwind CSS utilities for all styling. Prefer semantic color tokens from your design system (e.g., shadcn-vue CSS variables).

```vue
<template>
  <!-- Use semantic/design-system colors -->
  <h1 class="text-foreground text-4xl font-bold">Page Title</h1>
  <p class="text-muted-foreground">Secondary information</p>
  <button class="bg-primary text-primary-foreground hover:bg-primary/90">
    Primary Action
  </button>
  <div class="bg-muted border-border rounded-lg p-4">Card</div>
  <span class="text-destructive">Error</span>
</template>
```

### Responsive Design

```vue
<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <Card />
  </div>
  <h1 class="text-2xl md:text-3xl lg:text-4xl font-bold">Responsive</h1>
  <div class="hidden md:block">Desktop only</div>
  <div class="block md:hidden">Mobile only</div>
</template>
```

### Interactive States

```vue
<template>
  <button class="bg-primary hover:bg-primary/90 transition">Hover</button>
  <input class="border focus:border-ring focus:ring-2 focus:ring-ring/20" />
  <button class="disabled:opacity-50 disabled:cursor-not-allowed" :disabled="isLoading">
    Submit
  </button>
</template>
```

---

## Component Organization by Size

### Small Component (<100 lines)

Single file, minimal logic.

### Medium Component (100-300 lines)

Extract complex logic into composables, keep component focused on presentation.

### Large Component (>300 lines)

Split into sub-components:

```
ItemDetail/
  ItemDetail.vue (orchestrator)
  ItemHeader.vue
  ItemInfo.vue
  ItemActions.vue
```

---

## Common Anti-Patterns

### DON'T Use Options API

```vue
<!-- WRONG -->
<script>
export default {
  data() { return { count: 0 }; },
}
</script>
```

### DON'T Use `any` Type

```typescript
// WRONG
const data = ref<any>(null);

// CORRECT
const data = ref<Item | null>(null);
```

### DON'T Mutate Props Directly

```typescript
// WRONG
props.count++;

// CORRECT
const localCount = ref(props.count);
localCount.value++;
```

---

## Integration Patterns

### API Integration

```typescript
const items = ref<Item[]>([]);

onMounted(async () => {
  try {
    const response = await api.getItems();
    items.value = response.data || [];
  } catch (err) {
    error.value = 'Failed to load items';
  }
});
```

### Store Integration (Pinia)

```typescript
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/stores/userStore';

const userStore = useUserStore();
const { user } = storeToRefs(userStore);
```

### Router Integration

```typescript
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const itemId = route.params.id as string;
const goToItem = (id: string) => {
  router.push({ name: 'item-detail', params: { id } });
};
```

---

## Best Practices

1. **Type everything** - No `any`, use proper TypeScript types
2. **Use semantic colors** - Prefer design-system tokens over hardcoded colors
3. **Accessibility** - Labels, ARIA, semantic HTML
4. **Composables** - Extract reusable logic
5. **Single responsibility** - One component, one job
6. **Path imports** - Use `@/` not relative paths
7. **defineModel** - Use for all v-model bindings (Vue 3.4+)

## Related Skills

- **`ui-component-library`** - shadcn-vue component patterns
- **`storybook-testing`** - Testing Vue 3 components with Storybook
- **`typescript-patterns`** - Type-safe Vue 3 development
- **`form-validation`** - VeeValidate + Zod form patterns
- **`pinia-stores`** - State management patterns
