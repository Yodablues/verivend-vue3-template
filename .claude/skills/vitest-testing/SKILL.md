---
name: vitest-testing
description: "Vitest unit testing patterns for Vue 3, composables, stores, and utilities. Use ONLY for complex logic not testable in Storybook. Includes MSW integration, test templates, and best practices. Do NOT use for component UI testing (use storybook-testing instead, which is the PRIMARY testing method)."
allowed-tools: Read, Grep, Glob, Bash
references: []
---

# Vitest Testing Patterns

**Purpose**: Implementation patterns for writing Vitest unit tests.

**Prerequisites**: Load `testing-philosophy` skill first to understand when to use Vitest vs Storybook.

## Quick Reference

Vitest unit tests are the SECONDARY testing method for non-UI code in this codebase.

**For high-level strategy**, see `testing-philosophy` skill.
**For Storybook component tests**, see `storybook-testing` skill.

## Test File Structure

```
src/components/app/MyComponent/
  MyComponent.vue
  __tests__/
    MyComponent.spec.ts     # Vitest tests (use sparingly)
  __stories__/
    MyComponent.stories.ts  # Storybook stories (preferred)

src/lib/
  utils.ts
  __tests__/
    utils.spec.ts            # Good use case for Vitest

src/composables/
  useMyComposable.ts
  __tests__/
    useMyComposable.spec.ts  # Good use case for Vitest
```

---

## Test Templates

### Basic Utility Test

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from '@/lib/myFunction';

describe('myFunction', () => {
  it('should handle valid input', () => {
    const result = myFunction('input');
    expect(result).toBe('expected output');
  });

  it('should throw error for invalid input', () => {
    expect(() => myFunction('')).toThrow('Invalid input');
  });
});
```

### Component Test Template

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import MyComponent from '@/components/app/MyComponent.vue';

describe('MyComponent', () => {
  let wrapper: ReturnType<typeof mount>;

  beforeEach(() => {
    wrapper = mount(MyComponent, {
      props: {
        title: 'Test Title',
      },
    });
  });

  it('renders correctly', () => {
    expect(wrapper.text()).toContain('Test Title');
  });

  it('emits event when button clicked', async () => {
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('submit')).toBeTruthy();
  });
});
```

### Composable Test Template

```typescript
import { describe, it, expect } from 'vitest';
import { useMyComposable } from '@/composables/useMyComposable';

describe('useMyComposable', () => {
  it('should return expected values', () => {
    const { value, increment } = useMyComposable();

    expect(value.value).toBe(0);

    increment();
    expect(value.value).toBe(1);
  });
});
```

### Store Test Template

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useMyStore } from '@/stores/myStore';

describe('useMyStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should initialize with default state', () => {
    const store = useMyStore();
    expect(store.items).toEqual([]);
  });

  it('should add item', () => {
    const store = useMyStore();
    store.addItem({ id: '1', name: 'Test' });
    expect(store.items).toHaveLength(1);
  });
});
```

---

## MSW Integration (CRITICAL)

**ALWAYS use a centralized MSW setup helper** for API mocking:

```typescript
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { handlers } from '@/api/mocks/handlers';

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());

describe('MyComponent with API', () => {
  it('should fetch data', async () => {
    // Test uses MSW handlers automatically
    // Tests FAIL if any request lacks a handler (onUnhandledRequest: 'error')
  });
});
```

### Why `onUnhandledRequest: 'error'`?

- Tests fail automatically if any API request lacks a handler
- Better error messages showing which requests are missing handlers
- Prevents false positives

### Override Handlers for Error Cases

```typescript
import { http, HttpResponse } from 'msw';

it('should handle error state', async () => {
  server.use(
    http.get('/api/items/:id', () => {
      return HttpResponse.json({ error: 'Server error' }, { status: 500 });
    })
  );

  // Test error handling
});
```

---

## Shared Mocks

This project should have centralized mocks for common dependencies. Use them instead of writing inline factories:

```typescript
// vue-router mock
vi.mock('vue-router');
import { mockRouter } from '@/tests/vueRouterMock';

// vue-sonner (toast) mock
vi.mock('vue-sonner');
import { mockToast } from '@/tests/vueSonnerMock';
```

Always call `vi.clearAllMocks()` in `beforeEach` to reset call history between tests.

---

## Router Mocking

For most tests, a shared mock is sufficient:

```typescript
vi.mock('vue-router');
import { mockRouter, mockRoute } from '@/tests/vueRouterMock';

it('should navigate', () => {
  const { go } = useMyComposable();
  go('item-123');
  expect(mockRouter.push).toHaveBeenCalledWith({
    name: 'ItemDetail',
    params: { id: 'item-123' },
  });
});
```

For components that use `<RouterLink>` or need real Vue Router exports, use an inline factory with `vi.importActual`:

```typescript
vi.mock('vue-router', async () => {
  const actual = await vi.importActual('vue-router');
  return {
    ...actual,
    useRouter: () => mockRouter,
    useRoute: () => mockRoute,
  };
});
```

---

## Best Practices

- Use descriptive test names
- One assertion per test (when possible)
- Arrange-Act-Assert pattern
- Test behavior, not implementation
- Use `beforeEach` for setup
- Clean up resources in `afterEach`
- Don't test external libraries
- Don't test framework internals
- Don't duplicate Storybook tests

---

## Running Tests

```bash
npm run test:unit         # Run all unit tests
npm run test:ui           # UI with coverage
npm run test:coverage     # Generate coverage report
```

---

## Related Skills

- **`testing-philosophy`** - When to use Vitest vs Storybook
- **`vue3-patterns`** - Vue 3 Composition API patterns for composables being tested
- **`pinia-stores`** - Store testing patterns
