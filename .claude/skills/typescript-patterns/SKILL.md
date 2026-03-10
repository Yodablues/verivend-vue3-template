---
name: typescript-patterns
description: "TypeScript patterns for Vue 3, Composition API, and codebase conventions. Covers component typing, API composables, AG Grid, Pinia stores, and common type issues. Use when fixing type errors or improving type safety."
allowed-tools: Read, Grep, Glob
references: []
---

# TypeScript Patterns Skill

TypeScript patterns and conventions for Vue 3 Composition API projects.

## Quick Reference

### Project Standards

- **NEVER use `any`** - use proper types or `unknown` with type guards
- **Explicit return types** - All functions/composables must have explicit return types
- **Path alias** - Use `@/` for imports
- **Strict mode** - TypeScript strict mode is enabled

## Type Error Resolution Workflow

When fixing type errors, use this feedback loop:

```
Type Error Resolution:
- [ ] Step 1: Run npm run type-check to identify errors
- [ ] Step 2: Read error message carefully (file:line:column)
- [ ] Step 3: Identify root cause (missing type, wrong type, inference issue)
- [ ] Step 4: Apply fix (see common patterns below)
- [ ] Step 5: Re-run npm run type-check
- [ ] Step 6: If new errors appear, repeat from Step 2
- [ ] Step 7: Only proceed when type-check passes with 0 errors
```

**Validation commands:**
```bash
# Run type check
npm run type-check

# Check specific file patterns
npx vue-tsc --noEmit --declaration false 2>&1 | grep "src/components/MyComponent"
```

**Common fix patterns:**
| Error Type | Solution |
|------------|----------|
| `any` type detected | Add explicit type annotation |
| `undefined` not assignable | Add optional chaining (`?.`) or nullish coalescing (`??`) |
| Property doesn't exist | Check spelling, add to interface, or use type assertion |
| Argument type mismatch | Cast with `as Type` or fix the source type |
| Generic inference failed | Add explicit type parameter `<MyType>` |

---

## Vue 3 Component Typing

### Props with TypeScript

```typescript
// Props interface
interface Props {
  title: string;
  count?: number;
  items: Item[];
  status: 'active' | 'pending' | 'closed';
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
  items: () => [],
});

// Emits with TypeScript
const emit = defineEmits<{
  update: [value: string];
  close: [];
  'status-change': [oldStatus: string, newStatus: string];
}>();
```

### Composables with Explicit Return Types

```typescript
import type { Ref, ComputedRef } from 'vue';

interface UseMyComposableReturn {
  data: Ref<string>;
  loading: Ref<boolean>;
  isReady: ComputedRef<boolean>;
  refresh: () => Promise<void>;
}

function useMyComposable(): UseMyComposableReturn {
  const data = ref<string>('');
  const loading = ref<boolean>(false);
  const isReady = computed(() => !loading.value && !!data.value);

  const refresh = async (): Promise<void> => {
    loading.value = true;
    try {
      data.value = await fetchData();
    } finally {
      loading.value = false;
    }
  };

  return { data, loading, isReady, refresh };
}
```

### defineModel Typing (Vue 3.4+)

```typescript
// Typed model with default
const modelValue = defineModel<string>({ default: '' });
const count = defineModel<number>({ default: 0 });
const items = defineModel<string[]>({ default: () => [] });

// Named models
const firstName = defineModel<string>('firstName', { default: '' });
```

### Generic Component Typing

```vue
<script setup lang="ts" generic="T = unknown">
interface Props {
  items: T[];
  selected: T | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'item-clicked': [item: T, index: number];
}>();
</script>
```

---

## API Composable Typing

### Generic Fetch Pattern

```typescript
interface ApiResponse<T> {
  data: T;
  message?: string;
}

interface ItemResponse {
  items: Item[];
  total: number;
}

// Composable with typed response
export function useGetItems(orgId: string): Promise<ApiResponse<ItemResponse>> {
  return fetch(`/api/organizations/${orgId}/items`)
    .then(res => res.json());
}
```

### Typed API Composable Pattern

```typescript
import { ref } from 'vue';
import type { Ref } from 'vue';

interface UseApiReturn<T> {
  data: Ref<T | null>;
  error: Ref<string | null>;
  isLoading: Ref<boolean>;
  execute: () => Promise<void>;
}

export function useApi<T>(fetchFn: () => Promise<T>): UseApiReturn<T> {
  const data = ref<T | null>(null) as Ref<T | null>;
  const error = ref<string | null>(null);
  const isLoading = ref(false);

  const execute = async (): Promise<void> => {
    isLoading.value = true;
    error.value = null;
    try {
      data.value = await fetchFn();
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unknown error';
    } finally {
      isLoading.value = false;
    }
  };

  return { data, error, isLoading, execute };
}
```

---

## AG Grid Cell Renderers

```typescript
import type { ICellRendererParams } from 'ag-grid-community';

const props = defineProps<{
  params: ICellRendererParams;
}>();

// Typed column definitions
import type { ColDef } from 'ag-grid-community';

const columnDefs: ColDef[] = [
  { field: 'name', headerName: 'Name' },
  { field: 'status', headerName: 'Status' },
];
```

---

## Pinia Stores (Composition API -- REQUIRED)

```typescript
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  const setUser = (newUser: User): void => {
    user.value = newUser;
  };

  return { user, token, isAuthenticated, setUser };
});
```

---

## Common Type Issues

### 1. Missing Generic Type Parameters

```typescript
// WRONG - implicit any
const items = ref([]);

// CORRECT
const items = ref<Item[]>([]);
const data = ref<Data | null>(null);
```

### 2. Improper `any` Usage

```typescript
// WRONG
const processData = (data: any) => { ... };

// CORRECT - Use unknown with type guards
const processData = (data: unknown) => {
  if (isValidData(data)) {
    // data is now typed
  }
};

// Type guard
function isValidData(data: unknown): data is Data {
  return typeof data === 'object' && data !== null && 'id' in data;
}
```

### 3. Union Type Narrowing

```typescript
type Status = 'active' | 'pending' | 'closed';

// Discriminated unions
interface ActiveItem {
  status: 'active';
  activatedAt: Date;
}

interface PendingItem {
  status: 'pending';
  requestedAt: Date;
}

type Item = ActiveItem | PendingItem;

const handleItem = (item: Item): void => {
  if (item.status === 'active') {
    console.log(item.activatedAt); // TypeScript knows this exists
  }
};
```

### 4. Async/Promise Types

```typescript
// Always type async return values
const fetchItems = async (): Promise<Item[]> => {
  const response = await fetch('/api/items');
  return response.json();
};
```

### 5. Vue Component Ref Types

```typescript
import type { ComponentPublicInstance } from 'vue';

// DOM element ref
const inputRef = ref<HTMLInputElement | null>(null);

// Component instance ref
const childRef = ref<InstanceType<typeof ChildComponent> | null>(null);
```

### 6. Event Handler Types

```typescript
const handleClick = (event: MouseEvent): void => { ... };
const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  console.log(target.value);
};
const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Enter') { ... }
};
```

### 7. Record and Mapped Types

```typescript
// Key-value objects
const statusMap: Record<string, string> = {
  active: 'Active',
  pending: 'Pending',
};

// Partial for optional updates
const updateItem = (id: string, changes: Partial<Item>): void => { ... };

// Pick for subsets
type ItemSummary = Pick<Item, 'id' | 'name' | 'status'>;

// Omit for exclusions
type CreateItemPayload = Omit<Item, 'id' | 'createdAt'>;
```

---

## Type-Checking Workflow

1. **Run type-check**: `npm run type-check`
2. **Read error output**: Identify files and line numbers
3. **Diagnose root cause**: Missing types, incorrect generics, etc.
4. **Apply fix**: Add types, fix generics, update interfaces
5. **Verify**: Re-run `npm run type-check` until clean

## Quality Standards

- Zero `any` types
- Explicit return types on all functions
- Proper generic usage
- Type safety over convenience
- No `@ts-ignore` without documentation

## Related Skills

- **`vue3-patterns`** - Type-safe Vue 3 Composition API component development
- **`ui-component-library`** - Type-safe shadcn-vue component props and emits
- **`pinia-stores`** - Type-safe Pinia store patterns
- **`form-validation`** - Type-safe form validation with Zod
