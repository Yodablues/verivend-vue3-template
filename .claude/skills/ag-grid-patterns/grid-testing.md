# Grid Testing

Testing AG Grid components in Storybook using `getGridApi()` helper.

## Basic Grid Test

```typescript
import { getGridApi, waitFor, within, expect } from 'storybook/test';
import type { StoryObj } from '@storybook/vue3-vite';

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Wait for grid to render
    await waitFor(async () => {
      const gridApi = getGridApi('#items-grid');
      await expect(gridApi?.getRenderedNodes().length).toBeTruthy();
    });

    // Get grid API
    const gridApi = getGridApi('#items-grid');

    // Assert row count
    await expect(gridApi?.getDisplayedRowCount()).toBe(10);
  },
};
```

## Testing Row Data

```typescript
export const VerifyData: Story = {
  play: async () => {
    await waitFor(async () => {
      const gridApi = getGridApi('#items-grid');
      await expect(gridApi?.getRenderedNodes().length).toBeTruthy();
    });

    const gridApi = getGridApi('#items-grid');

    // Check first row
    const firstRow = gridApi?.getDisplayedRowAtIndex(0);
    await expect(firstRow?.data.name).toBe('First Item');

    // Check all rows have required fields
    const rowCount = gridApi?.getDisplayedRowCount() || 0;
    for (let i = 0; i < rowCount; i++) {
      const row = gridApi?.getDisplayedRowAtIndex(i);
      await expect(row?.data.id).toBeDefined();
      await expect(row?.data.name).toBeDefined();
    }
  },
};
```

## Testing with MSW

```typescript
import { http, HttpResponse } from 'msw';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const ErrorState: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/items`, () => {
          return HttpResponse.json({ error: 'Server error' }, { status: 500 });
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.findByText(/Failed to load/i)).resolves.toBeInTheDocument();
  },
};

export const EmptyState: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get(`${API_BASE_URL}/items`, () => {
          return HttpResponse.json({ items: [], total: 0 });
        }),
      ],
    },
  },
  play: async () => {
    await waitFor(async () => {
      const gridApi = getGridApi('#items-grid');
      await expect(gridApi?.getDisplayedRowCount()).toBe(0);
    });
  },
};
```

## Testing Sorting

```typescript
export const Sorting: Story = {
  play: async ({ step }) => {
    await step('wait for grid', async () => {
      await waitFor(async () => {
        const gridApi = getGridApi('#items-grid');
        await expect(gridApi?.getRenderedNodes().length).toBeTruthy();
      });
    });

    await step('sort by name descending', async () => {
      const gridApi = getGridApi('#items-grid');
      gridApi?.applyColumnState({
        state: [{ colId: 'name', sort: 'desc' }],
      });
    });
  },
};
```

## Testing Filtering

```typescript
export const Filtering: Story = {
  play: async ({ step }) => {
    await step('wait for grid', async () => {
      await waitFor(async () => {
        const gridApi = getGridApi('#items-grid');
        await expect(gridApi?.getRenderedNodes().length).toBeTruthy();
      });
    });

    await step('filter by status', async () => {
      const gridApi = getGridApi('#items-grid');
      gridApi?.setFilterModel({
        status: { type: 'equals', filter: 'active' },
      });

      const rowCount = gridApi?.getDisplayedRowCount();
      await expect(rowCount).toBeLessThan(10);
    });
  },
};
```

## Helper Functions

### waitForGridDataLoad()

**Location**: `src/tests/helpers/agGridTestHelpers.ts`

**ALWAYS use this helper** instead of writing custom grid wait logic. It handles skeleton row detection and MSW race conditions.

```typescript
import { waitForGridDataLoad } from '@/tests/helpers/agGridTestHelpers';

export const MyStory: Story = {
  play: async ({ step }) => {
    await step('wait for grid to load', async () => {
      await waitForGridDataLoad('#items-grid');
    });

    const gridApi = getGridApi('#items-grid');
    const firstRow = gridApi?.getDisplayedRowAtIndex(0);
    await expect(firstRow?.data.name).toBe('First Item');
  },
};
```

**With options:**

```typescript
await waitForGridDataLoad('#items-grid', {
  timeout: 10000,  // Custom timeout (default: 5000ms)
  minRows: 5       // Minimum rows to wait for (default: 1)
});
```

**Why use this helper:**

1. **Skeleton detection**: Verifies first row is NOT a skeleton (`data.id !== 'skeleton'`)
2. **Grid API verification**: Ensures grid is fully initialized
3. **Row count validation**: Waits for minimum number of data rows
4. **MSW race conditions**: Handles timing issues with mock API responses

## Best Practices

- Always wait for grid to render before asserting
- Use `getGridApi()` to access grid API by ID
- Test data correctness, interactions, and edge cases
- Use MSW for error and empty state testing
- Use `waitForGridDataLoad()` helper instead of custom wait logic
- Never hardcode delays -- use waitFor with conditions
- Test user-visible behavior, not implementation details
