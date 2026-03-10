---
name: ag-chart-patterns
description: "AG Charts Enterprise patterns including theme configuration, Google Fonts, and common chart options. Use when building charts, graphs, or data visualizations."
allowed-tools: Read, Grep, Glob
references:
  - chart-setup.md
---

# AG Charts Patterns

Comprehensive patterns for AG Charts Enterprise data visualizations.

**Reference Files**:
- `chart-setup.md` - Complete setup, theme configuration, chart types, troubleshooting

---

## Quick Decision Tree

```
Need a chart?
|- Bar/Line/Pie chart -> Use AgCharts with agChartsBaseOptions
|- Funnel chart -> Use AgCharts funnel series
|- Data table -> See ag-grid-patterns skill instead
\- Simple stats -> Consider Card components instead

Setting up a chart?
|- Start here -> Import agChartsBaseOptions and spread it
|- Need custom theme? -> Extend agChartsTheme
|- Need no-data state? -> Use createNoDataRenderer()
\- Font not working? -> Check Google Fonts setup below
```

---

## Core Requirements

**MANDATORY for all AG Charts components:**

### 1. Use Centralized Options (REQUIRED)

```typescript
import { agChartsBaseOptions, createNoDataRenderer } from '@/lib/agCharts';
import type { AgChartOptions } from 'ag-charts-enterprise';

const chartOptions = computed<AgChartOptions>(() => ({
  ...agChartsBaseOptions,  // MUST spread first
  data: myData,
  series: [{ type: 'bar', xKey: 'category', yKey: 'value' }],
}));
```

### 2. No Data Overlay (REQUIRED)

```typescript
const chartOptions = computed<AgChartOptions>(() => ({
  ...agChartsBaseOptions,
  data: hasData ? myData : [],
  overlays: {
    noData: {
      renderer: createNoDataRenderer('No Data Found'),
    },
  },
  // ...series
}));
```

### 3. Type Assertion (REQUIRED for advanced options)

AG Charts TypeScript types don't fully support all API features. Use type assertions:

```typescript
const chartOptions = computed<AgChartOptions>(() => ({
  ...agChartsBaseOptions,
  // ...options
} as AgChartOptions));
```

---

## Centralized Configuration

Located at `src/lib/agCharts.ts`. Provides `agChartsTheme`, `agChartsBaseOptions`, and `createNoDataRenderer()`.

**See `chart-setup.md`** for full source code and detailed configuration options.

---

## Quick Reference

### Imports

```typescript
// Required imports
import { AgCharts } from 'ag-charts-vue3';
import type { AgChartOptions } from 'ag-charts-enterprise';
import { agChartsBaseOptions, createNoDataRenderer } from '@/lib/agCharts';
import 'ag-charts-enterprise';  // Required for enterprise features

// Vue imports
import { ref, computed } from 'vue';
```

### Chart Types

| Type | Series Config | Use Case |
|------|---------------|----------|
| `bar` | `{ type: 'bar', xKey, yKey }` | Category comparisons |
| `line` | `{ type: 'line', xKey, yKey }` | Trends over time |
| `pie` | `{ type: 'pie', angleKey, legendItemKey }` | Part-to-whole |
| `funnel` | `{ type: 'funnel', stageKey, valueKey }` | Conversion funnels |
| `donut` | `{ type: 'donut', angleKey }` | Part-to-whole with center |

---

## Minimal Setup Example

```vue
<script setup lang="ts">
import { computed } from 'vue';
import { AgCharts } from 'ag-charts-vue3';
import type { AgChartOptions } from 'ag-charts-enterprise';
import { agChartsBaseOptions, createNoDataRenderer } from '@/lib/agCharts';
import 'ag-charts-enterprise';

interface ChartData {
  category: string;
  value: number;
}

const props = defineProps<{
  data: ChartData[];
}>();

const chartOptions = computed<AgChartOptions>(() => {
  const hasData = props.data.some((item) => item.value > 0);

  return {
    ...agChartsBaseOptions,
    data: hasData ? props.data : [],
    overlays: {
      noData: {
        renderer: createNoDataRenderer('No Data Available'),
      },
    },
    series: [
      {
        type: 'bar',
        xKey: 'category',
        yKey: 'value',
        fill: 'hsl(var(--primary))',
        stroke: 'black',
        strokeWidth: 1,
      },
    ],
  } as AgChartOptions;
});
</script>

<template>
  <ag-charts
    class="h-full w-full"
    :options="chartOptions"
  />
</template>
```

---

## Google Fonts Quick Rule

AG Charts requires special syntax for Google Fonts -- a plain string won't work:

```typescript
// CORRECT -- triggers Google Font loading
fontFamily: [{ googleFont: 'Inter' }, 'sans-serif']

// WRONG -- falls back to system font
fontFamily: 'Inter, sans-serif'
```

This is already handled by `agChartsBaseOptions`, so always spread it first.

---

## Best Practices Checklist

- Spread `agChartsBaseOptions` FIRST in chart options
- Use `createNoDataRenderer()` for empty states
- Use type assertion `as AgChartOptions` for advanced options
- Import `ag-charts-enterprise` for enterprise features
- Check `hasData` before passing data array
- Use your brand color palette for chart fills
- Never use raw font family strings for Google Fonts
- Never forget `loadGoogleFonts: true` (use `agChartsBaseOptions`)
- Never inline theme configuration (use centralized theme)

---

## Troubleshooting Quick Reference

| Issue | Cause | Fix |
|-------|-------|-----|
| Font not loading | Missing `loadGoogleFonts` or wrong syntax | Use `agChartsBaseOptions` |
| TypeScript error on theme | Type doesn't support `{ googleFont }` | Add `as AgChartOptions` |
| Chart not rendering | Missing enterprise import | Add `import 'ag-charts-enterprise'` |
| No data overlay not showing | Data array not empty | Check `hasData` logic |
| Labels cut off | Container too small | Ensure parent has height |
| Axes labels overlapping | Too many data points | Use `rotation` on labels |

---

## Related Skills

- **`ag-grid-patterns`** - AG Grid for tabular data displays
- **`vue3-patterns`** - Vue 3 Composition API patterns
- **`typescript-patterns`** - Type-safe AG Charts usage
