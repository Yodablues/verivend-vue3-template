---
name: ag-grid-patterns
description: "AG Grid Enterprise patterns including skeleton loaders, column types, cell renderers, and testing with getGridApi. Use when building data tables, grids, or tabular displays. Do NOT use for responsive grid+card layouts (use responsive-grid-view instead)."
allowed-tools: Read, Grep, Glob
references:
  - grid-setup.md
  - column-types.md
  - cell-renderers.md
  - grid-testing.md
---

# AG Grid Patterns

Comprehensive patterns for AG Grid Enterprise data tables.

**Reference Files**:
- `grid-setup.md` - Complete setup, import organization, event handling, troubleshooting
- `column-types.md` - Currency, date, number formatting, shared column definitions
- `cell-renderers.md` - Creating custom renderers, ICellRendererParams, registration
- `grid-testing.md` - getGridApi(), waitForGridDataLoad(), MSW integration, edge cases

---

## Quick Decision Tree

```
Need AG Grid?
|- Desktop grid with mobile cards -> Use ResponsiveGridView (see responsive-grid-view skill)
|- Desktop-only grid -> Use AgGridVue directly (this skill)
\- Simple list -> Consider Card components instead

Setting up a grid?
|- Have existing pattern? -> Copy from grid-setup.md
|- Need column types? -> See column-types.md
|- Need custom cell renderer? -> See cell-renderers.md
\- Writing tests? -> See grid-testing.md
```

---

## Core Requirements

**MANDATORY for all AG Grid components:**

### 1. Unique ID (REQUIRED)

```vue
<AgGridVue
  id="items-grid"  <!-- REQUIRED for getGridApi() -->
  :columnDefs="colDefs"
  ...
/>
```

### 2. Skeleton Loader (REQUIRED)

```typescript
import { useAGGridSkeletonLoader } from '@/composables/useAGGridSkeletonLoader';
import { standardDefaultColDef } from '@/utils/aggrid';

const defaultColDef = ref<ColDef>({
  ...standardDefaultColDef,  // MUST spread first
  cellRendererSelector: useAGGridSkeletonLoader(),
});
```

### 3. Height in Storybook (REQUIRED)

```typescript
decorators: [
  (story: any) => ({
    components: { story },
    template: '<story class="h-svh"/>',  // Direct height required
  }),
],
```

---

## Quick Reference

### Column Types

| Type | Usage | Example |
|------|-------|---------|
| `currency` | Formats as `$1,234` | `{ field: 'amount', type: 'currency' }` |
| `currencyWithCents` | Formats as `$1,234.56` | `{ field: 'price', type: 'currencyWithCents' }` |
| `date` | Consistent date format | `{ field: 'createdAt', type: 'date' }` |
| `number` | Right-aligned | `{ field: 'count', type: 'number' }` |

### Shared Column Definitions

| Column | Properties | Usage |
|--------|------------|-------|
| `nameColumn` | flex: 2, minWidth: 200, maxWidth: 500 | `{ ...nameColumn, cellRenderer: NameRenderer }` |
| `emailColumn` | flex: 1.5, minWidth: 200, maxWidth: 400 | `{ ...emailColumn }` |
| `actionsColumn` | width: 100, pinned: 'right' | `{ ...actionsColumn, cellRenderer: ActionsRenderer }` |
| `checkboxColumn` | width: 60, pinned: 'left' | `{ ...checkboxColumn }` |

### Imports

```typescript
import { AgGridVue } from 'ag-grid-vue3';
import type { ColDef, GridReadyEvent } from 'ag-grid-community';
import { currency, date, number, standardDefaultColDef, nameColumn, emailColumn } from '@/utils/aggrid';
import { useAGGridSkeletonLoader } from '@/composables/useAGGridSkeletonLoader';
```

---

## Minimal Setup Example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type { ColDef } from 'ag-grid-community';
import { currency, standardDefaultColDef, nameColumn } from '@/utils/aggrid';
import { useAGGridSkeletonLoader } from '@/composables/useAGGridSkeletonLoader';

const colTypes = { currency };

const defaultColDef = ref<ColDef>({
  ...standardDefaultColDef,
  cellRendererSelector: useAGGridSkeletonLoader(),
});

const colDefs = ref<ColDef[]>([
  { ...nameColumn, headerName: 'Item Name' },
  { field: 'amount', headerName: 'Amount', type: 'currency', flex: 1 },
]);

const rowData = ref([]);
const isLoading = ref(false);
</script>

<template>
  <div class="ag-theme-quartz h-full w-full">
    <AgGridVue
      id="items-grid"
      :columnDefs="colDefs"
      :rowData="rowData"
      :defaultColDef="defaultColDef"
      :columnTypes="colTypes"
      :loading="isLoading"
      class="h-full w-full"
    />
  </div>
</template>
```

**See `grid-setup.md` for complete examples with API integration, events, and error handling.**

---

## Testing Quick Reference

### Basic Test Pattern

```typescript
import { waitForGridDataLoad } from '@/tests/helpers/agGridTestHelpers';
import { getGridApi } from 'ag-grid-community';

export const Default: Story = {
  play: async () => {
    // Wait for data to load
    await waitForGridDataLoad('#items-grid', { minRows: 5, timeout: 5000 });

    // Access grid API
    const gridApi = getGridApi('#items-grid');
    await expect(gridApi?.getDisplayedRowCount()).toBe(10);
  },
};
```

### Edge Cases

| Scenario | Pattern |
|----------|---------|
| Loading skeleton | Check `firstRow?.data?.id === 'skeleton'` |
| Empty state | Check `gridApi?.getDisplayedRowCount() === 0` |
| MSW race condition | Use `await waitForGridDataLoad()` before interactions |
| Checkbox selection | Use index-based `getAllByRole('checkbox')[1]` (see below) |

### Checkbox Column DOM Structure

AG Grid renders checkboxes in a **separate column**, NOT inside the row element:

```typescript
// WRONG - checkbox is not inside row DOM
const row = canvas.getByText('Item Name').closest('[role="row"]');
const checkbox = within(row).getByRole('checkbox'); // Won't find it!

// CORRECT - get all checkboxes by index
const checkboxes = canvas.getAllByRole('checkbox');
// Index 0 = header "Select All" checkbox
// Index 1+ = data row checkboxes
const firstRowCheckbox = checkboxes[1];
if (firstRowCheckbox) {
  await userEvent.click(firstRowCheckbox);
}
```

**See `grid-testing.md` for comprehensive testing patterns.**

---

## Column Sizing

**Use `flex` for responsive columns** (AG Grid official recommendation):

```typescript
const colDefs = ref<ColDef[]>([
  { field: 'name', flex: 2, minWidth: 200 },  // Takes 2x space
  { field: 'email', flex: 1 },                 // Takes 1x space
  { field: 'actions', width: 100 },            // Fixed width
]);
```

**DON'T use `autoSizeStrategy: { type: 'fitGridWidth' }`** - conflicts with flex.

---

## Best Practices Checklist

- Unique `id` attribute on every grid
- `standardDefaultColDef` spread FIRST in defaultColDef
- `useAGGridSkeletonLoader()` for loading states
- Shared columns (nameColumn, emailColumn) for consistency
- Column types (currency, date, number) not inline formatters
- `flex` for responsive column sizing
- `ag-theme-quartz` theme class
- Height decorator in Storybook stories
- Never skip ID attribute
- Never use autoSizeStrategy with flex
- Never spread standardDefaultColDef after custom properties

---

## Troubleshooting Quick Reference

| Issue | Cause | Fix |
|-------|-------|-----|
| Columns not filling width | Missing flex | Use `standardDefaultColDef` or add `flex` |
| Console warning about flex | Using autoSizeStrategy | Remove autoSizeStrategy |
| Properties not overriding | Wrong spread order | Put `...standardDefaultColDef` FIRST |
| Shared column not working | Missing spread | Use `{ ...nameColumn, ... }` |
| Grid not rendering in Storybook | Missing height | Add `h-svh` decorator |
| getGridApi returns undefined | Missing/wrong ID | Check `id` attribute |
| Checkbox not found in row | AG Grid DOM structure | Use `getAllByRole('checkbox')[index]` |

**See `grid-setup.md` for detailed troubleshooting.**

---

## Related Skills

- **`responsive-grid-view`** - ResponsiveGridView wrapper for desktop grid + mobile cards
- **`storybook-testing`** - Testing grids with getGridApi() and waitForGridDataLoad()
- **`typescript-patterns`** - Type-safe AG Grid usage with ColDef and GridOptions
- **`vue3-patterns`** - Vue 3 Composition API patterns for grid components
