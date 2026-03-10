---
name: responsive-grid-view
description: "ResponsiveGridView wrapper combining AG Grid (desktop) with mobile card layouts. Use when building responsive data displays that need both desktop grid and mobile card views, handling sort/filter sync, or implementing skeleton loading. Do NOT use for desktop-only data grids without mobile card views (use ag-grid-patterns instead)."
allowed-tools: Read, Grep, Glob
---

# ResponsiveGridView Skill

Quick reference guide for the ResponsiveGridView wrapper component that standardizes the responsive AG Grid + mobile cards pattern.

## Purpose

ResponsiveGridView is a unified component that:
- Automatically switches between AG Grid (desktop) and card list (mobile) based on breakpoints
- Handles sorting/filtering synchronization between views
- Provides skeleton loading for both desktop and mobile
- Offers consistent UX patterns across all data views
- Reduces boilerplate code for responsive data tables

## Implementation Workflow

Copy this checklist and track progress when implementing a new ResponsiveGridView:

```
ResponsiveGridView Implementation:
- [ ] Step 1: Create component file and import ResponsiveGridView
- [ ] Step 2: Define TypeScript interface for row data
- [ ] Step 3: Create column definitions using standard utilities
- [ ] Step 4: Set up data fetching with loading state
- [ ] Step 5: Implement custom mobile card (recommended)
- [ ] Step 6: Add header actions if needed (search, buttons)
- [ ] Step 7: Test desktop view (>=768px) - grid renders, sorts work
- [ ] Step 8: Test mobile view (<768px) - cards render, sort sync works
- [ ] Step 9: Verify skeleton loading states
- [ ] Step 10: Create Storybook story with viewport tests
```

---

## When to Use ResponsiveGridView

**Use ResponsiveGridView when:**
- Displaying tabular data that needs both desktop grid and mobile card views
- You need built-in quick filter (search) functionality
- You need consistent skeleton loading during data fetches
- You want sorting to work seamlessly across desktop/mobile

**Don't use ResponsiveGridView when:**
- Desktop-only view (just use AgGridVue directly)
- Mobile-only view (just use card components directly)
- Highly custom grid behavior that conflicts with the wrapper
- Complex multi-level grouping or tree data structures

## Basic Usage

```vue
<script setup lang="ts">
import { ResponsiveGridView } from '@/components/ui/responsive-grid-view';
import { nameColumn, emailColumn, currency } from '@/utils/aggrid';
import type { ColDef } from 'ag-grid-community';

interface Contact {
  id: string;
  name: string;
  email: string;
  amount: number;
}

const contacts = ref<Contact[]>([]);
const loading = ref(false);

const columnDefs: ColDef[] = [
  { ...nameColumn, field: 'name' },
  { ...emailColumn, field: 'email' },
  { field: 'amount', headerName: 'Amount', type: 'currency' },
];
</script>

<template>
  <ResponsiveGridView
    :row-data="contacts"
    :column-defs="columnDefs"
    :column-types="{ currency }"
    :loading="loading"
    :enable-quick-filter="true"
  />
</template>
```

## Key Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `rowData` | `T[]` | required | Array of data objects to display |
| `columnDefs` | `ColDef[]` | required | AG Grid column definitions |
| `loading` | `boolean` | `false` | Shows skeleton loaders when true |
| `breakpoint` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Tailwind breakpoint for desktop/mobile switch |
| `mobileControlsMode` | `'drawer' \| 'floating'` | `'drawer'` | Mobile controls: drawer (bottom sheet) or floating (FAB buttons) |
| `enableQuickFilter` | `boolean` | `false` | Shows search input in header |
| `quickFilterPlaceholder` | `string` | `'Search...'` | Placeholder text for search |
| `skeletonCount` | `number` | `10` | Number of skeleton rows to show |
| `columnTypes` | `Record<string, ColDef>` | `undefined` | AG Grid column type definitions |
| `defaultColDef` | `ColDef` | `undefined` | Default column definition overrides |
| `gridOptions` | `GridOptions` | `undefined` | Additional AG Grid options |
| `pagination` | `boolean` | `false` | Enable AG Grid pagination |
| `rowSelectionOptions` | `RowSelectionOptions` | `undefined` | AG Grid row selection config |
| `selectionColumnDef` | `ColDef` | `undefined` | Checkbox column definition |
| `enableMobileSelection` | `boolean` | `false` | Show checkboxes in mobile cards |
| `selectAllEnabled` | `boolean` | `false` | Show "Select All" in mobile header |

## Key Slots

| Slot | Slot Props | Description |
|------|------------|-------------|
| `card` | `{ row: T, index: number, isSelected?: boolean, toggleSelection?: () => void }` | Custom mobile card renderer |
| `actions` | `{ actions: GridAction[] \| undefined }` | Action buttons for desktop header and mobile bottom bar |
| `list-filter-actions` | none | Custom filter controls for both desktop and mobile headers |
| `pinned-row` | `{ row: unknown, columnDefs: ColDef[] }` | Pinned row content (totals/summary) |
| `empty-description` | none | Custom description text in the mobile empty state |

## Key Events

| Event | Payload | Description |
|-------|---------|-------------|
| `grid-ready` | `GridReadyEvent` | AG Grid is ready |
| `model-updated` | `ModelUpdatedEvent` | Grid data model updated |
| `selection-changed` | `SelectionChangedEvent` | Row selection changed |
| `row-clicked` | `RowClickedEvent` | AG Grid row clicked (desktop) |
| `card-clicked` | `CardClickEvent<T>` | Mobile card clicked |
| `sort-changed` | `colId: string, order: 'asc' \| 'desc' \| null` | Sort state changed |

### CardClickEvent vs RowClickedEvent

**Important**: The events have different payload structures:

```typescript
// CardClickEvent (mobile cards)
interface CardClickEvent<T> {
  row: T;           // The row data
  index: number;    // Index in sorted/filtered data
  source: 'keyboard' | 'click';
}

// RowClickedEvent (AG Grid desktop)
interface RowClickedEvent {
  data: T;          // The row data (note: .data not .row)
  rowIndex: number;
}
```

**Common Pattern**: If using the same handler for both events:

```vue
<ResponsiveGridView
  @row-clicked="handleRowClicked($event.data)"
  @card-clicked="handleRowClicked($event.row as MyType)"
>
```

## Exposed Methods

Access via template ref:

```vue
<script setup>
const gridViewRef = ref();

// Access grid API
const gridApi = gridViewRef.value?.gridApi;

// Check if desktop view
const isDesktop = gridViewRef.value?.isDesktop;

// Get sorted/filtered data
const data = gridViewRef.value?.sortedFilteredData;

// Programmatically update sort
gridViewRef.value?.updateSort('name', 'asc');
</script>

<template>
  <ResponsiveGridView ref="gridViewRef" ... />
</template>
```

## Default Behaviors

1. **Desktop View (>= md breakpoint)**:
   - Renders full AG Grid with all features
   - Uses `standardDefaultColDef` from `@/utils/aggrid`
   - Skeleton loader integrated via `useAGGridSkeletonLoader()`
   - Quick filter applies instantly via grid API

2. **Mobile View (< md breakpoint)**:
   - Renders card list from `sortedFilteredData`
   - Uses `DefaultCardRenderer` if no custom `#card` slot provided
   - Shows sort controls if `#mobile-sort` slot provided
   - Cards emit `card-clicked` event on click

3. **Skeleton Loading**:
   - When `loading: true`, shows `skeletonCount` skeleton rows/cards
   - Skeleton rows have `{ id: 'skeleton' }` for identification
   - Automatically filtered out from `sortedFilteredData`

4. **Sort/Filter Sync**:
   - Desktop sorts update mobile card order automatically
   - Mobile sort controls update desktop grid via `updateSort()`
   - Quick filter applies to both desktop and mobile views

## Testing ResponsiveGridView

### Dual-Rendering Pitfall (Desktop + Mobile)

**Critical**: ResponsiveGridView renders **both** the AG Grid (desktop) and the card list (mobile) in the DOM simultaneously, toggling visibility via CSS (`hidden` classes at breakpoints). This means:

- `getAllByText('Enabled')` may return **double** the expected count
- After an overlay closes, its `aria-hidden` cleanup can briefly expose both renderers
- **Workaround**: Query by **action buttons** or scope queries to a specific container

```typescript
// BAD -- returns double count due to dual rendering
const badges = within(gridElement).getAllByText('Enabled');

// GOOD -- action buttons are only rendered in the active viewport
const buttons = await canvas.findAllByRole('button', {
  name: /disable/i,
});
await expect(buttons).toHaveLength(2);
```

## Row Selection

For row selection with checkboxes:

```vue
<script setup lang="ts">
import { checkboxColumn } from '@/utils/aggrid';
import type { RowSelectionOptions, SelectionChangedEvent } from 'ag-grid-community';

const rowSelectionOptions = ref<RowSelectionOptions>({
  mode: 'multiRow',
  enableClickSelection: false,
  enableSelectionWithoutKeys: true,
});

const selectedItems = ref([]);

function onSelectionChanged(event: SelectionChangedEvent) {
  selectedItems.value = event.api.getSelectedRows();
}
</script>

<template>
  <ResponsiveGridView
    :row-selection-options="rowSelectionOptions"
    :selection-column-def="checkboxColumn"
    :enable-mobile-selection="true"
    :select-all-enabled="true"
    @selection-changed="onSelectionChanged"
    ...
  >
    <template #card="{ row, isSelected, toggleSelection }">
      <MyCard :item="row" :selected="isSelected" @toggle="toggleSelection" />
    </template>
  </ResponsiveGridView>
</template>
```

## Quick Start Checklist

- [ ] Import ResponsiveGridView from `@/components/ui/responsive-grid-view`
- [ ] Define column definitions using standard column utilities
- [ ] Pass `rowData`, `columnDefs`, and `loading` props
- [ ] Add `enableQuickFilter` if search is needed
- [ ] Provide custom `#card` slot for better mobile UX
- [ ] Add `#actions` slot for CTA buttons
- [ ] Test both desktop (>=768px) and mobile (<768px) viewports
- [ ] Verify skeleton loading states work correctly
- [ ] Test sorting synchronization between desktop/mobile
- [ ] Add Storybook story for visual regression testing

## Related Skills

- **`storybook-testing`** - Testing patterns including responsive viewport testing
- **`ag-grid-patterns`** - Base AG Grid setup patterns
- **`vue3-patterns`** - Vue 3 Composition API patterns
