# Column Types

Predefined column type definitions for consistent formatting across all grids.

## Importing Column Types

```typescript
import { currency, currencyWithCents, date, number } from '@/utils/aggrid';

const colTypes = { currency, currencyWithCents, date, number };
```

```vue
<template>
  <AgGridVue :columnTypes="colTypes" ... />
</template>
```

## Currency Type

Formats numbers as currency without cents.

```typescript
{
  field: 'amount',
  headerName: 'Amount',
  type: 'currency',
}
```

**Output**: `$1,234,567` (no cents)

## Currency With Cents Type

Formats numbers as currency with cents.

```typescript
{
  field: 'price',
  headerName: 'Price',
  type: 'currencyWithCents',
}
```

**Output**: `$1,234.56`

## Date Type

Formats ISO dates consistently.

```typescript
{
  field: 'createdAt',
  headerName: 'Created',
  type: 'date',
}
```

**Input**: `2024-01-15T10:30:00Z`
**Output**: `Jan 15, 2024` (or locale-specific format)

## Number Type

Right-aligns numeric values.

```typescript
{
  field: 'count',
  headerName: 'Count',
  type: 'number',
}
```

## Custom Column Type

```typescript
import type { ColTypeDef } from 'ag-grid-community';

export const percentage: ColTypeDef = {
  cellDataType: 'number',
  valueFormatter: (params) => {
    if (params.value == null) return '';
    return `${params.value}%`;
  },
  cellStyle: { textAlign: 'right' },
};

// Use in component
const colTypes = { currency, date, number, percentage };

const colDefs = ref<ColDef[]>([
  {
    field: 'completionRate',
    headerName: 'Completion',
    type: 'percentage',
  },
]);
```

## Combining Types with Overrides

```typescript
const colDefs = ref<ColDef[]>([
  {
    field: 'amount',
    type: 'currency',
    cellStyle: { fontWeight: 'bold' },
    headerClass: 'font-semibold',
  },
]);
```

## Best Practices

- Use predefined types for consistent formatting
- Import and register types in `colTypes` object
- Use appropriate currency type (with/without cents)
- Never inline formatters -- use column types instead
- Centralize custom types in a shared utility file
