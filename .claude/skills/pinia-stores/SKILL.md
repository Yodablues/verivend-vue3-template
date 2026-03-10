---
name: pinia-stores
description: "Pinia store patterns with Composition API, persistence, and testing. Use when creating stores, managing application state, or implementing data caching."
allowed-tools: Read, Grep, Glob
references: []
---

# Pinia Store Patterns

Comprehensive patterns for Pinia stores using Composition API.

## Core Principles

**Composition API Exclusively**: Use `defineStore` with setup function pattern.

**Type Safety**: All state, getters, and actions must be fully typed.

**API Integration**: Stores consume API composables/functions from `src/api/`.

**Separation of Concerns**: One store per resource (items, users, settings).

## Quick Reference

### Store File Structure

```
src/stores/
  userStore.ts      # Authentication and user state
  itemStore.ts      # Item-specific state
  settingsStore.ts  # App settings/preferences
  index.ts          # Re-exports (optional)
```

### Basic Store Template

```typescript
// src/stores/itemStore.ts
import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import type { Item } from '@/types/Item';

export const useItemStore = defineStore('items', () => {
  // State
  const items = ref<Item[]>([]);
  const selectedItemId = ref<string | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters (computed)
  const selectedItem = computed(() => {
    return items.value.find(d => d.id === selectedItemId.value) || null;
  });

  const activeItems = computed(() => {
    return items.value.filter(d => d.status === 'active');
  });

  // Actions
  const fetchItems = async (orgId: string) => {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await api.getItems(orgId);
      items.value = response.data?.items || [];
    } catch (err) {
      error.value = 'Failed to fetch items';
    } finally {
      isLoading.value = false;
    }
  };

  const selectItem = (itemId: string) => {
    selectedItemId.value = itemId;
  };

  return {
    // State
    items,
    selectedItemId,
    isLoading,
    error,
    // Getters
    selectedItem,
    activeItems,
    // Actions
    fetchItems,
    selectItem,
  };
});
```

---

## Loading/Error State Pattern

Always include loading and error state for async operations:

```typescript
const isLoading = ref(false);
const error = ref<string | null>(null);

const fetchData = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    // ... fetch logic
  } catch (err) {
    error.value = 'Failed to fetch data';
  } finally {
    isLoading.value = false;
  }
};
```

---

## Writable Computed Pattern

For two-way binding on computed values:

```typescript
const selectedOrganizationId = computed({
  get() {
    return setOrganizationId.value || user.value.memberships?.[0]?.organizationId;
  },
  set(organizationId: string) {
    setOrganizationId.value = organizationId;
  },
});
```

---

## Persistence Configuration

Use `pinia-plugin-persistedstate` for client-side persistence:

```typescript
export const useItemStore = defineStore(
  'items',
  () => {
    // ... store setup
  },
  {
    persist: {
      key: 'app-items',
      storage: localStorage,
      paths: ['selectedItemId'], // Only persist these (NOT isLoading, error)
    },
  }
);
```

**Important**: NEVER persist:
- `isLoading` or `error` states
- Sensitive data (tokens, passwords)
- API responses directly (transform first)

---

## Store to Component to API Architecture

```
Component
  --> Store (Pinia)
       --> API Composable / Fetch
            --> Backend API
```

Components should NOT call API composables directly if state needs to be shared.

---

## Using Stores in Components

```typescript
import { storeToRefs } from 'pinia';
import { useItemStore } from '@/stores/itemStore';

const itemStore = useItemStore();

// IMPORTANT: Use storeToRefs for reactive destructuring
const { items, isLoading, error, selectedItem } = storeToRefs(itemStore);

// Actions can be destructured directly (they're not reactive)
const { fetchItems, selectItem } = itemStore;

onMounted(() => {
  fetchItems('org-123');
});
```

---

## Store Composition (Store-to-Store)

Stores can use other stores:

```typescript
export const useItemStore = defineStore('items', () => {
  const userStore = useUserStore();
  const { selectedOrganizationId } = storeToRefs(userStore);

  const fetchItems = async () => {
    if (!selectedOrganizationId.value) return;
    // Use the org ID from user store
    const response = await api.getItems(selectedOrganizationId.value);
    items.value = response.data?.items || [];
  };

  // Re-fetch when organization changes
  watch(selectedOrganizationId, () => {
    fetchItems();
  });

  return { /* ... */ };
});
```

---

## Common Pitfalls

### Destructuring Loses Reactivity

```typescript
// BAD - loses reactivity
const { items } = useItemStore();

// GOOD - preserves reactivity
const store = useItemStore();
// Access via store.items

// ALSO GOOD - use storeToRefs
const { items } = storeToRefs(useItemStore());
```

### Mutating State Outside Actions

Always use actions for state changes. Don't mutate store state directly from components.

### Persisting Too Much

Only persist what's needed: selections, user preferences, cached IDs. Don't persist loading/error states or full API responses.

### Using Options API

Always use Composition API (setup function) with `defineStore`.

---

## Testing Stores

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useItemStore } from '@/stores/itemStore';

describe('useItemStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should initialize with default state', () => {
    const store = useItemStore();
    expect(store.items).toEqual([]);
    expect(store.isLoading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('should select an item', () => {
    const store = useItemStore();
    store.selectItem('item-123');
    expect(store.selectedItemId).toBe('item-123');
  });

  it('should compute active items', () => {
    const store = useItemStore();
    store.items = [
      { id: '1', name: 'Active', status: 'active' },
      { id: '2', name: 'Closed', status: 'closed' },
    ];
    expect(store.activeItems).toHaveLength(1);
    expect(store.activeItems[0].name).toBe('Active');
  });
});
```

### Testing Async Actions with MSW

```typescript
import { setupServer } from 'msw/node';
import { handlers } from '@/api/mocks/handlers';
import { http, HttpResponse } from 'msw';

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

it('should fetch items', async () => {
  const store = useItemStore();
  await store.fetchItems('org-123');

  expect(store.items.length).toBeGreaterThan(0);
  expect(store.isLoading).toBe(false);
  expect(store.error).toBeNull();
});

it('should handle fetch error', async () => {
  server.use(
    http.get('/api/organizations/:orgId/items', () => {
      return HttpResponse.json(null, { status: 500 });
    })
  );

  const store = useItemStore();
  await store.fetchItems('org-123');

  expect(store.error).toBe('Failed to fetch items');
  expect(store.items).toEqual([]);
});
```

---

## When to Use Stores

**Use a store when:**
- Need to share state across multiple components
- Need to cache API responses
- Need localStorage persistence
- Managing complex client-side state (selections, filters)

**Don't use a store when:**
- State is local to a single component
- No caching or sharing needed
- Simple API call without state management

---

## Related Skills

- **`vue3-patterns`** - Composition API patterns used in stores
- **`typescript-patterns`** - Type safety patterns for stores
- **`vitest-testing`** - Testing complex store logic
- **`form-validation`** - Form state management with VeeValidate
