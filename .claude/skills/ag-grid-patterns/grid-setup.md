# Grid Setup

Complete patterns for setting up AG Grid components with proper configuration.

## Complete Grid Component

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type {
  ColDef,
  GridOptions,
  GridReadyEvent,
} from 'ag-grid-community';
import { useAGGridSkeletonLoader } from '@/composables/useAGGridSkeletonLoader';
import { currency, date, number } from '@/utils/aggrid';
import type { Item } from '@/types/Item';
import StatusBadge from './StatusBadge.vue';
import ActionButtons from './ActionButtons.vue';

// Props
interface Props {
  categoryId: string;
  showActions?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showActions: true,
});

// Column types
const colTypes = { currency, date, number };

// Cell renderers
const components = {
  StatusBadge,
  ActionButtons,
};

// Default column definition
const defaultColDef = ref<ColDef>({
  cellRendererSelector: useAGGridSkeletonLoader(),
  sortable: true,
  filter: true,
  resizable: true,
});

// Column definitions
const colDefs = ref<ColDef[]>([
  {
    field: 'name',
    headerName: 'Name',
    flex: 2,
    pinned: 'left',
  },
  {
    field: 'amount',
    headerName: 'Amount',
    type: 'currency',
    flex: 1,
  },
  {
    field: 'createdAt',
    headerName: 'Created',
    type: 'date',
    flex: 1,
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    cellRenderer: 'StatusBadge',
  },
  {
    field: 'actions',
    headerName: 'Actions',
    cellRenderer: 'ActionButtons',
    sortable: false,
    filter: false,
    pinned: 'right',
    width: 100,
  },
]);

// Grid options
const gridOptions = ref<GridOptions>({
  pagination: true,
  paginationPageSize: 20,
  paginationPageSizeSelector: [10, 20, 50, 100],
});

// Row data
const rowData = ref<Item[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

// Fetch data
const fetchItems = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    // Replace with your API call
    const response = await fetch(`/api/items?category=${props.categoryId}`);
    const data = await response.json();
    rowData.value = data.items || [];
  } catch (err) {
    error.value = 'An unexpected error occurred';
    console.error('Failed to fetch items:', err);
  } finally {
    isLoading.value = false;
  }
};

// Grid ready event
const onGridReady = (event: GridReadyEvent) => {
  // Grid API is available via event.api
};

onMounted(() => {
  fetchItems();
});
</script>

<template>
  <div>
    <div v-if="error" class="mb-4 p-4 bg-destructive/10 border border-destructive text-destructive rounded">
      {{ error }}
    </div>

    <div class="ag-theme-quartz h-[600px] w-full">
      <AgGridVue
        id="items-grid"
        :columnDefs="colDefs"
        :rowData="rowData"
        :defaultColDef="defaultColDef"
        :columnTypes="colTypes"
        :components="components"
        :gridOptions="gridOptions"
        :loading="isLoading"
        @gridReady="onGridReady"
        class="h-full w-full"
      />
    </div>
  </div>
</template>
```

## Column Sizing with Flex

**AG Grid recommends using `flex` for responsive column sizing** instead of `autoSizeStrategy`. The flex approach is more performant and avoids scrollbar flicker issues.

### Responsive Columns with Flex

```typescript
const colDefs = ref<ColDef[]>([
  {
    field: 'name',
    headerName: 'Name',
    flex: 2, // Takes 2 parts of available space
  },
  {
    field: 'amount',
    headerName: 'Amount',
    type: 'currency',
    flex: 1,
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
  },
  {
    field: 'actions',
    headerName: 'Actions',
    width: 100, // Fixed width for action buttons
    pinned: 'right',
    sortable: false,
    filter: false,
  },
]);
```

### Flex with Min/Max Width

```typescript
const colDefs = ref<ColDef[]>([
  {
    field: 'name',
    headerName: 'Name',
    flex: 2,
    minWidth: 200,
    maxWidth: 500,
  },
  {
    field: 'description',
    headerName: 'Description',
    flex: 3,
    minWidth: 300,
  },
]);
```

### When to Use Width vs Flex

- **Use `flex`** for content columns that should scale responsively
- **Use `width`** for fixed-size columns (checkboxes, actions, icons)
- **Combine `flex` with `minWidth`/`maxWidth`** to constrain column sizing

## Pagination Options

```typescript
const gridOptions = ref<GridOptions>({
  pagination: true,
  paginationPageSize: 20,
  paginationPageSizeSelector: [10, 20, 50, 100],
  paginationAutoPageSize: false,
});
```

## Row Selection (v32.2+)

AG Grid v32.2+ uses `rowSelectionOptions` for all selection configuration. The old `rowSelection`, `checkboxSelection`, and `suppressRowClickSelection` props are deprecated.

### Multiple Selection with Checkboxes

```typescript
import type { RowSelectionOptions } from 'ag-grid-community';
import { checkboxColumn } from '@/utils/aggrid';

const rowSelectionOptions: RowSelectionOptions = {
  mode: 'multiRow',
  checkboxes: true,
  headerCheckbox: true,
};

const selectedRows = ref<Item[]>([]);

const onSelectionChanged = (event: SelectionChangedEvent) => {
  selectedRows.value = event.api.getSelectedRows();
};
```

```vue
<template>
  <AgGridVue
    :row-selection-options="rowSelectionOptions"
    :selection-column-def="checkboxColumn"
    @selection-changed="onSelectionChanged"
    ...
  />
</template>
```

### Single Selection

```typescript
const rowSelectionOptions: RowSelectionOptions = {
  mode: 'singleRow',
};
```

## Sorting

### Default Sort

```typescript
const colDefs = ref<ColDef[]>([
  {
    field: 'createdAt',
    sort: 'desc',
    sortIndex: 0,
  },
  {
    field: 'name',
    sort: 'asc',
    sortIndex: 1,
  },
]);
```

## Filtering

### Column-Specific Filters

```typescript
const colDefs = ref<ColDef[]>([
  { field: 'name', filter: 'agTextColumnFilter' },
  { field: 'amount', filter: 'agNumberColumnFilter' },
  { field: 'createdAt', filter: 'agDateColumnFilter' },
  { field: 'status', filter: 'agSetColumnFilter' },
]);
```

## Grid API Access

```vue
<script setup lang="ts">
import type { GridReadyEvent, GridApi } from 'ag-grid-community';

const gridApi = ref<GridApi | null>(null);

const onGridReady = (event: GridReadyEvent) => {
  gridApi.value = event.api;
};

const exportToCsv = () => {
  gridApi.value?.exportDataAsCsv();
};

const clearFilters = () => {
  gridApi.value?.setFilterModel(null);
};
</script>

<template>
  <div>
    <div class="mb-4 flex gap-2">
      <Button @click="exportToCsv">Export CSV</Button>
      <Button @click="clearFilters">Clear Filters</Button>
    </div>
    <AgGridVue @gridReady="onGridReady" ... />
  </div>
</template>
```

## Performance Options

```typescript
const gridOptions = ref<GridOptions>({
  suppressColumnVirtualisation: false,
  suppressRowVirtualisation: false,
  animateRows: true,
  debounceVerticalScrollbar: true,
  rowBuffer: 10,
});
```

## Best Practices

- Unique `id` attribute on every grid
- `useAGGridSkeletonLoader()` for loading states
- Column types for consistent formatting
- `flex` for responsive column sizing, `width` for fixed columns
- Type safety with AG Grid TypeScript types
- Never skip ID (required for testing)
- Never use autoSizeStrategy with flex
