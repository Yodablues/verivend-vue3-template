---
name: storybook-testing
description: "Storybook interaction test patterns with Testing Library queries, play functions, MSW mocking, and responsive viewport testing. Use when writing component tests, creating stories, testing user interactions, or testing responsive components at different breakpoints. Do NOT use for complex utility/composable unit tests without UI (use vitest-testing instead)."
allowed-tools: Read, Grep, Glob, Bash
references: []
---

# Storybook Testing Patterns

**Purpose**: Implementation patterns for writing Storybook interaction tests.

**Prerequisites**: Load `testing-philosophy` skill first to understand when to use Storybook vs Vitest.

## Quick Reference

Storybook interaction tests are the PRIMARY testing method for components in this codebase.

**For high-level strategy**, see `testing-philosophy` skill.
**For Vitest unit tests**, see `vitest-testing` skill.

## Running & Debugging Storybook Tests

### Commands

```bash
# Run ALL Storybook tests (headless Playwright/Chromium)
npm run test:storybook

# Run specific story FILE(S) by path filter
npm run test:storybook -- EditItemView
npm run test:storybook -- items/

# Run specific test(s) by TEST NAME pattern (-t flag)
npm run test:storybook -- -t "Default"
npm run test:storybook -- -t "Default|EmptyState"

# Combine file filter + test name filter
npm run test:storybook -- EditItemView -t "Default"
```

**IMPORTANT**: Always use `npm run test:storybook`, NEVER use `npx vitest` directly (it won't pick up the correct project config).

### Reading Test Results

Test results are written to **`test-results/vitest-results.json`** after every run. **Always read this file first** before re-running tests.

```bash
# Parse failed tests from the JSON results file
cat test-results/vitest-results.json | python3 -c "
import json, sys
data = json.load(sys.stdin)
for suite in data.get('testResults', []):
    failed = [t for t in suite.get('assertionResults', []) if t['status'] == 'failed']
    if failed:
        print(f'\n=== {suite[\"name\"]} ===')
        for t in failed:
            print(f'  FAIL: {t[\"fullName\"]}')
            for msg in t.get('failureMessages', [])[:1]:
                for line in msg.strip().split('\n')[:5]:
                    print(f'    {line}')
"
```

### Workflow for Fixing Test Failures

1. **Read existing results**: Parse `test-results/vitest-results.json` to understand failures
2. **Investigate root cause**: Read the failing story file AND the component it tests
3. **Fix the issue**: Edit story, component, or MSW handlers as needed
4. **Run only affected tests**: `npm run test:storybook -- StoryFileName`
5. **Verify fix**: Check the new `test-results/vitest-results.json`

**IMPORTANT**: Do NOT run the full test suite repeatedly. Use file path filters to run only the affected stories.

### Critical: Correct Imports

```typescript
// CORRECT - Use these imports
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';

// WRONG - These will cause errors
import type { Meta, StoryObj } from '@storybook/vue3';     // Missing -vite
import { expect, userEvent } from '@storybook/test';        // Wrong package path
```

---

## Story Structure

### Basic Story Template

```typescript
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import MyComponent from '@/components/app/MyComponent.vue';

const meta = {
  title: 'Components/Common/MyComponent',
  component: MyComponent,
  tags: ['autodocs'],
} satisfies Meta<typeof MyComponent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Example Title',
    status: 'active',
  },
};
```

### Viewport Configuration

```typescript
export const MobileView: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } }
};
```

---

## Query Strategy (CRITICAL)

> **"The more your tests resemble the way your software is used, the more confidence they can give you."**

### Testing Library Query Priority

Follow this priority order -- use the **highest tier** query that works:

```
Tier 1 -- Accessible to Everyone (PREFERRED):
  1. getByRole       -- buttons, dialogs, menuitems, checkboxes, grids
  2. getByLabelText  -- form fields with labels or aria-label
  3. getByPlaceholderText -- inputs without labels (last resort for inputs)
  4. getByText       -- non-interactive content (headings, paragraphs)
  5. getByDisplayValue -- pre-filled form values

Tier 2 -- Semantic:
  6. getByAltText    -- images
  7. getByTitle      -- avoid (not reliably accessible)

Tier 3 -- Test IDs (LAST RESORT):
  8. getByTestId     -- only when no accessible query works
```

**Target metrics**: `getByRole` > 50% of queries, `getByTestId` < 15%

**ENFORCEMENT**: If a story exceeds 15% `getByTestId` usage, the components likely need accessibility fixes. Fix the components first, not the tests.

### Common Role Mappings

| Component | Role | Example Query |
|-----------|------|---------------|
| shadcn-vue `<Button>` | `button` | `getByRole('button', { name: /submit/i })` |
| reka-ui `<DropdownMenuItem>` | `menuitem` | `getByRole('menuitem', { name: /edit/i })` |
| reka-ui `<DropdownMenuContent>` | `menu` | `getByRole('menu')` |
| shadcn-vue `<Dialog>` | `dialog` | `getByRole('dialog')` |
| shadcn-vue `<Checkbox>` | `checkbox` | `getByRole('checkbox', { name: /agree/i })` |
| `<input type="search">` | `searchbox` | `getByRole('searchbox')` |

### NEVER Query by CSS Classes

```typescript
// BAD: Breaks when styles change
canvasElement.querySelector('.bg-muted');
await expect(element).toHaveClass('text-primary');

// GOOD: Query by what users see
canvas.getByText(/welcome/i);
await expect(element).toHaveTextContent('Welcome');
```

### NEVER Use Direct DOM Access

```typescript
// BAD: Bypasses Testing Library
element.getElementsByClassName('ag-cell-value');
expect(element.innerHTML).toContain('John');

// GOOD: Use Testing Library queries
within(element).getByText('John');
await expect(element).toHaveTextContent('John');
```

### When testId Is Acceptable

Use `data-testid` ONLY when no accessible query exists:
- Skeleton loaders -- no semantic role
- Third-party DOM you don't control (AG Grid internal elements)
- Decorative/structural elements with no user-facing meaning
- Hidden file inputs (`<input type="file" class="hidden">`)

**NEVER use testId for**: buttons with text, labeled inputs, selects, headings, links, checkboxes.

### Query Types

| Type | Returns | When Not Found | Async | Use Case |
|------|---------|----------------|-------|----------|
| `getBy` | Element | Throws | No | Element exists NOW |
| `queryBy` | Element or null | null | No | Check absence |
| `findBy` | Promise<Element> | Throws | **Yes** | Wait up to 1000ms |

---

## Interaction Patterns

**CRITICAL**: Always `await` userEvent methods and assertions.

```typescript
import { expect, userEvent, within } from 'storybook/test';

export const ClickButton: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole('button', { name: /submit/i });
    await userEvent.click(button);

    await expect(canvas.getByText('Success!')).toBeInTheDocument();
  },
};
```

### Form Interactions

```typescript
export const FillForm: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const nameInput = canvas.getByLabelText(/name/i);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'John Doe');

    const emailInput = canvas.getByLabelText(/email/i);
    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, 'john@example.com');

    await userEvent.click(canvas.getByRole('button', { name: /submit/i }));
  },
};
```

---

## Async Testing Rules

### Using findBy (Preferred)

```typescript
// CORRECT: findBy waits automatically
const successMessage = await canvas.findByText(/success/i);
const dialog = await canvas.findByRole('dialog');
```

### Using waitFor

**CRITICAL**: Callbacks MUST throw errors to trigger retries.

```typescript
// CORRECT: Assertion throws, triggers retry
await waitFor(async () => {
  await expect(canvas.getByText('Success')).toBeInTheDocument();
});

// WRONG: Returning falsy doesn't retry!
await waitFor(() => {
  return canvas.queryByText('Success') !== null; // Won't retry!
});
```

---

## MSW Integration

### Central Happy Path Rule

**GOLDEN RULE**: All happy path handlers MUST live in `src/api/mocks/handlers/`. Override inline ONLY for error/edge cases.

```typescript
// CORRECT: Override for error case only
export const ErrorState: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/items/:id', () => {
          return HttpResponse.json(null, { status: 500 });
        }),
      ],
    },
  },
};
```

### Runtime MSW Handler Overrides

Use runtime overrides to test success AND error paths in a single story mount:

```typescript
import { http, HttpResponse } from 'msw';

export const SubmitWorkflow: Story = {
  play: async ({ step }) => {
    const canvas = within(document.body);

    await step('Submit successfully', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /confirm/i }));
      // Assert success state
    });

    // Override MSW for error path (synchronous -- no async on step callback)
    await step('Override MSW for error path', () => {
      // Use your MSW override helper to prepend error handler
      overrideMswHandler(
        http.post('/api/endpoint', () =>
          HttpResponse.json({ error: 'Failed' }, { status: 500 }))
      );
    });

    await step('Submit again and verify error', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /confirm/i }));
      // Assert error state
    });
  },
};
```

---

## Common Testing Issues

### Toast Notifications

**Problem**: Toasts render in `document.body` via portals, not in component tree.

**Solution**: Create a helper that queries `document.body` with `waitFor`:

```typescript
// Example toast helper
export async function waitForToast(text: string | RegExp, options?: { timeout?: number; type?: string }) {
  const body = within(document.body);
  await waitFor(
    () => {
      const toast = body.getByText(text);
      expect(toast).toBeInTheDocument();
    },
    { timeout: options?.timeout ?? 3000 }
  );
}
```

### Overlay pointer-events Recovery

**Problem**: reka-ui sets `pointer-events: none` on `<body>` while overlays (DropdownMenu, Dialog, Select) are open. After closing, there's a brief transition before restoration.

**Solution**: Wait for pointer-events to restore between sequential portal interactions:

```typescript
// Example pointer-events helper
export async function waitForPointerEvents(options?: { timeout?: number }) {
  await waitFor(
    () => {
      expect(document.body.style.pointerEvents).not.toBe('none');
    },
    { timeout: options?.timeout ?? 2000 }
  );
}

// Usage between sequential overlay interactions
await userEvent.click(firstSelectOption); // closes first Select
await waitForPointerEvents();             // body pointer-events restoring
await userEvent.click(secondSelectTrigger); // opens second Select
```

### AG Grid Testing

```typescript
// Wait for grid to load data before interacting
import { waitForGridDataLoad } from '@/tests/helpers/agGridTestHelpers';

await waitForGridDataLoad('#items-grid');
await userEvent.click(button); // Now safe to interact
```

---

## Debugging Strategies

### 1. Interactions Panel

- Play icon: Pause/resume execution
- Step through: Execute interactions one at a time
- **Use `step()`** to organize interactions

### 2. Testing Library Debug

```typescript
import { logRoles } from '@testing-library/dom';

// Discover available roles
logRoles(canvasElement);

// Debug DOM state
canvas.debug();
canvas.debug(element);
```

### 3. Testing Playground

```typescript
canvas.logTestingPlaygroundURL(); // Interactive query builder
```

---

## Story Organization

| File Location | Title Pattern |
|---------------|---------------|
| `src/components/ui/**` | `UI/{Subcategory}/{ComponentName}` |
| `src/components/app/**` | `Components/{Subcategory}/{ComponentName}` |
| `src/views/**` | `Views/{Subcategory}/{ComponentName}` |

### Story Naming Conventions

- **Default** - Basic/happy path
- **Empty** - Empty state
- **Loading** - Loading state
- **Error** - Error state
- **[Feature]State** - Specific states (e.g., `ApprovedState`)
- **[Interaction]** - Interaction tests (e.g., `ClickButton`, `FillForm`)
- **[Feature]Workflow** - Combined workflow tests (e.g., `InviteUserFullWorkflow`)

### File Location

```
src/components/app/MyComponent/
  MyComponent.vue
  __tests__/
    MyComponent.spec.ts        # Vitest (use sparingly)
  __stories__/
    MyComponent.stories.ts     # Storybook (preferred)
```

---

## Combined Workflow Stories

**Prefer combining related interactions into a single story** to reduce test overhead (mount, MSW setup, browser context).

**Combine when**: Multiple actions on same component state, form validation then success, success + error paths via runtime MSW overrides.

**Separate when**: Different user roles, different MSW handlers at mount, different args, independent features.

---

## Coverage as a Barometer

**Coverage is guidance, not a target.** Use coverage reports to find **untested scenarios**, not to chase 100%. Focus on testing user workflows, not code lines.

---

## Accessibility Best Practices

Accessibility-first testing ensures screen reader compatibility, keyboard navigation, and ARIA correctness. All interactive elements should have accessible names, form inputs need labels, and modals need `role="dialog"`.

---

## When to Use Each Test Type

**Storybook (PRIMARY)**: Component rendering, user interactions, API integration, state changes, accessibility, visual behavior.

**Vitest (SECONDARY)**: Pure utility functions, complex business logic, edge cases, non-UI code.

**If in doubt, use Storybook.** See `testing-philosophy` skill for full decision matrix.

## Related Skills

- **`testing-philosophy`** - When to use Storybook vs Vitest
- **`vue3-patterns`** - Vue 3 component patterns being tested
- **`ui-component-library`** - shadcn-vue component behavior and accessibility
- **`vitest-testing`** - Vitest unit test patterns (secondary)
