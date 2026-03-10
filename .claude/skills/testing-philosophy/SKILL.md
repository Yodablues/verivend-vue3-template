---
name: testing-philosophy
description: "Testing strategy guide for choosing between Storybook (PRIMARY) and Vitest (SECONDARY). Use when deciding how to test a feature, component, or utility function."
allowed-tools: Read, Grep, Glob
references: []
---

# Testing Philosophy

**Purpose**: Decision guide for choosing the right testing approach.

For implementation details, load:
- `storybook-testing` - How to write Storybook interaction tests
- `vitest-testing` - How to write Vitest unit tests

## Core Philosophy

**GOLDEN RULE**: "The more your tests resemble the way your software is used, the more confidence they can give you."

## Testing Hierarchy

### 1. Storybook Interaction Tests (PRIMARY)

**Use for**: All component testing

- Render tests (smoke tests)
- User interaction simulation
- API integration via MSW
- Accessibility testing
- Visual behavior

**Load skill**: `storybook-testing`

### 2. Vitest Unit Tests (SECONDARY)

**Use for**: Non-UI code only

- Complex business logic
- Pure utilities and algorithms
- Composable functions
- Store logic
- Edge cases not easily tested in Storybook

**Load skill**: `vitest-testing`

## When to Use What

| Code Type | Test Method | Load Skill |
|-----------|-------------|------------|
| Vue Components (.vue) | Storybook | `storybook-testing` |
| User Interactions | Storybook | `storybook-testing` |
| Utilities (src/lib/) | Vitest | `vitest-testing` |
| Composables (useX) | Vitest | `vitest-testing` |
| Pinia Stores | Vitest | `vitest-testing` |
| Pure Functions | Vitest | `vitest-testing` |

## Decision Tree

```
Is it a component?
  Yes --> Use Storybook (PRIMARY)
          Load: storybook-testing skill

  No --> Is it complex business logic?
          Yes --> Use Vitest (SECONDARY)
                  Load: vitest-testing skill

          No --> Does it need tests at all?
                  No --> Skip (trivial code)
```

## Why Storybook First?

- **Develop and test simultaneously** with instant feedback
- **Real browser rendering** (not JSDOM)
- **Visual debugging** via Interactions panel
- **Stories are composable** - reuse in e2e tests
- **Eliminates test duplication** across testing layers

### Limitations of Storybook Testing

**What Storybook catches**:
- Functional correctness (props, events, rendering)
- Visual regressions
- Interaction flows
- Error states

**What Storybook misses**:
- **Input latency**: `userEvent.type()` is slower than real users (50ms vs 10-20ms)
- **Component-specific performance**: Similar components may have different performance characteristics not exposed in isolation
- **Browser-specific bugs**: Tests typically run in one browser
- **Real page context**: No competing components, simpler DOM

**When to escalate beyond Storybook**:
1. Component involves user input -- test rapid typing in real environment
2. Component has CSS transitions -- test in multiple browsers
3. Performance-critical component -- manual performance testing
4. Similar component has performance issues -- compare in real environment

**Solution**: Use Storybook for functional testing, supplement with:
- Real environment testing (rapid user interactions)
- Multiple browser testing (Chrome, Firefox, Safari)
- User testing (staging environment)

## Test Helper Discovery

**Location**: `src/tests/helpers/`

The codebase provides specialized test helpers for common patterns. **ALWAYS check for existing helpers before writing custom test logic.**

### Why Use Test Helpers?

1. **Consistent patterns** - Same approach across all tests
2. **Battle-tested** - Handles edge cases and race conditions
3. **Reduced maintenance** - Update once, all tests benefit
4. **Documented behavior** - Clear intent and usage examples

### Discovery Process

When you need to wait for something in tests:

1. **Check** `src/tests/helpers/` for existing utilities
2. **Review** similar test files to see what they use
3. **Ask** if unsure whether to use existing helper vs custom logic
4. **Prefer** standard helpers over custom implementations

## Progressive Skill Loading

### For test-builder agent (Storybook mode):
```
1. Load testing-philosophy (this file) - Understand "why Storybook"
2. Load storybook-testing - Learn "how to write Storybook tests"
```

### For test-builder agent (Vitest mode):
```
1. Load testing-philosophy (this file) - Understand "when to use Vitest"
2. Load vitest-testing - Learn "how to write Vitest tests"
```

## Interaction Best Practices

### Prefer `userEvent` over `fireEvent`

`userEvent` simulates real user behavior (focus, keydown, keyup, input events), while `fireEvent` dispatches a single synthetic event.

```typescript
// PREFERRED: Simulates real user typing
await userEvent.type(input, 'hello');

// USE SPARINGLY: Only for file inputs and documented workarounds
await fireEvent.change(fileInput, { target: { files: [mockFile] } });
```

**When `fireEvent` is acceptable:**
- File `<input type="file">` -- `userEvent` doesn't support file selection
- reka-ui components that require specific event sequences (documented case-by-case)

**Never do:**
- `element.click()` -- always use `await userEvent.click(element)`
- Redundant `fireEvent.change` after `userEvent.type`

### Never Assert CSS Classes

Tests should verify **behavior**, not **implementation details**:

```typescript
// BAD: Asserts styling details
await expect(element).toHaveClass('cursor-pointer');
await expect(element).toHaveClass('bg-primary');

// GOOD: Assert visibility, text content, or computed behavior
await expect(element).toBeVisible();
await expect(element).toHaveTextContent('Welcome');
await expect(element).toBeEnabled();
```

### Never Use Direct DOM Access

```typescript
// BAD: Bypasses Testing Library
element.getElementsByClassName('ag-cell-value');
expect(element.innerHTML).toContain('John');

// GOOD: Use Testing Library queries
within(element).getByText('John');
await expect(element).toHaveTextContent('John');
```

For AG Grid cell data, use the Grid API instead of DOM queries:
```typescript
const gridApi = getGridApi('#my-grid');
const nodes = gridApi?.getRenderedNodes();
```

## Key Principle

**Storybook is PRIMARY, Vitest is SECONDARY**

- Always try Storybook first for component testing
- Only use Vitest for non-UI logic
- Don't duplicate tests across both (choose the right tool)

## Related Skills

- **`storybook-testing`** - PRIMARY testing approach for all component testing
- **`vitest-testing`** - SECONDARY testing approach for complex logic

---

**Next Steps**: Load the appropriate implementation skill for your task.
