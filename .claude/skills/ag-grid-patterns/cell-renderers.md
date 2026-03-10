# Cell Renderers

Custom cell renderer components for complex cell content.

## When to Use Cell Renderers

Use cell renderers when:
- Displaying badges, chips, or status indicators
- Adding action buttons in cells
- Showing icons or images
- Complex HTML structure needed
- Interactive elements (buttons, links)

## Basic Cell Renderer

```vue
<!-- StatusBadge.vue -->
<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community';
import { computed } from 'vue';
import { Badge } from '@/components/ui/badge';

const props = defineProps<{
  params: ICellRendererParams;
}>();

const statusColor = computed(() => {
  switch (props.params.value) {
    case 'active':
      return 'bg-green text-white';
    case 'pending':
      return 'bg-yellow text-foreground';
    case 'closed':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
});
</script>

<template>
  <Badge :class="statusColor">
    {{ params.value }}
  </Badge>
</template>
```

## ICellRendererParams

The `params` prop provides access to:

```typescript
interface ICellRendererParams {
  value: any;                    // Cell value
  data: any;                     // Row data object
  node: RowNode;                 // Row node
  colDef: ColDef;                // Column definition
  column: Column;                // Column instance
  api: GridApi;                  // Grid API
  columnApi: ColumnApi;          // Column API
  context: any;                  // Grid context
  setValue: (value: any) => void; // Update cell value
}
```

## Action Buttons Renderer

```vue
<!-- ActionButtons.vue -->
<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community';
import { Button } from '@/components/ui/button';
import { router } from '@/router';

const props = defineProps<{
  params: ICellRendererParams;
}>();

const handleView = () => {
  router.push({
    name: 'item-detail',
    params: { id: props.params.data.id },
  });
};

const handleEdit = () => {
  router.push({
    name: 'item-edit',
    params: { id: props.params.data.id },
  });
};
</script>

<template>
  <div class="flex gap-2">
    <Button size="sm" variant="ghost" @click="handleView">View</Button>
    <Button size="sm" variant="ghost" @click="handleEdit">Edit</Button>
    <Button size="sm" variant="ghost" class="text-destructive" @click="handleDelete">
      Delete
    </Button>
  </div>
</template>
```

## Link Renderer

```vue
<!-- LinkRenderer.vue -->
<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community';

const props = defineProps<{
  params: ICellRendererParams;
}>();

const href = computed(() => {
  return `/items/${props.params.data.id}`;
});
</script>

<template>
  <router-link :to="href" class="text-primary hover:underline">
    {{ params.value }}
  </router-link>
</template>
```

## Progress Bar Renderer

```vue
<!-- ProgressBar.vue -->
<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community';
import { computed } from 'vue';

const props = defineProps<{
  params: ICellRendererParams;
}>();

const percentage = computed(() => {
  const value = props.params.value || 0;
  return Math.min(100, Math.max(0, value));
});

const progressColor = computed(() => {
  if (percentage.value >= 100) return 'bg-green-500';
  if (percentage.value >= 75) return 'bg-primary';
  if (percentage.value >= 50) return 'bg-yellow-500';
  return 'bg-destructive';
});
</script>

<template>
  <div class="w-full flex items-center gap-2">
    <div class="flex-1 h-2 bg-muted rounded-full overflow-hidden">
      <div
        :class="progressColor"
        class="h-full transition-all"
        :style="{ width: `${percentage}%` }"
      />
    </div>
    <span class="text-sm text-muted-foreground">{{ percentage }}%</span>
  </div>
</template>
```

## Registering Cell Renderers

### Option 1: Components Object

```vue
<script setup lang="ts">
import StatusBadge from './StatusBadge.vue';
import ActionButtons from './ActionButtons.vue';

const components = {
  StatusBadge,
  ActionButtons,
};

const colDefs = ref<ColDef[]>([
  { field: 'status', cellRenderer: 'StatusBadge' },
  { field: 'actions', cellRenderer: 'ActionButtons' },
]);
</script>

<template>
  <AgGridVue :columnDefs="colDefs" :components="components" ... />
</template>
```

### Option 2: Inline Component

```vue
<script setup lang="ts">
import StatusBadge from './StatusBadge.vue';

const colDefs = ref<ColDef[]>([
  { field: 'status', cellRenderer: StatusBadge },
]);
</script>
```

## Cell Renderer with Events via Context

```vue
<!-- ActionButtons.vue -->
<script setup lang="ts">
import type { ICellRendererParams } from 'ag-grid-community';

const props = defineProps<{
  params: ICellRendererParams;
}>();

const handleEdit = () => {
  if (props.params.context?.onEdit) {
    props.params.context.onEdit(props.params.data.id);
  }
};
</script>
```

### Providing Context

```vue
<script setup lang="ts">
const gridContext = {
  onEdit: (id: string) => {
    router.push({ name: 'edit', params: { id } });
  },
  onDelete: (id: string) => {
    handleDelete(id);
  },
};
</script>

<template>
  <AgGridVue :context="gridContext" ... />
</template>
```

## Best Practices

- Always type params prop with `ICellRendererParams`
- Access row data via `params.data`, cell value via `params.value`
- Use existing UI library components (Badge, Button, etc.)
- Pass callbacks via grid context for events
- Keep renderers lightweight -- no heavy logic
- Never mutate `params.data` -- read-only
