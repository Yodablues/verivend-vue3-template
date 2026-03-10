# AG Charts Setup Guide

Complete setup patterns for AG Charts Enterprise.

## Installation & Imports

AG Charts Enterprise is already installed in the project. Use these imports:

```typescript
// Vue component wrapper
import { AgCharts } from 'ag-charts-vue3';

// TypeScript types
import type { AgChartOptions, AgChartTheme } from 'ag-charts-enterprise';

// Enterprise features (REQUIRED import)
import 'ag-charts-enterprise';

// Centralized configuration
import { agChartsBaseOptions, agChartsTheme, createNoDataRenderer } from '@/lib/agCharts';

// Vue utilities
import { ref, computed, onMounted, onUnmounted } from 'vue';
```

---

## Centralized Configuration Details

### `src/lib/agCharts.ts` Full Source

```typescript
import type { AgChartTheme, AgChartOptions } from 'ag-charts-enterprise';

/**
 * Shared AG Charts theme with Inter font from Google Fonts.
 * Use this theme in all AG Charts to ensure consistent styling.
 */
export const agChartsTheme: AgChartTheme = {
  baseTheme: 'ag-default',
  params: {
    fontFamily: [{ googleFont: 'Inter' }, 'sans-serif'],
  },
};

/**
 * Common AG Charts options that should be applied to all charts.
 * Spread these into your chart options.
 */
export const agChartsBaseOptions: Partial<AgChartOptions> = {
  theme: agChartsTheme,
  loadGoogleFonts: true,
  background: {
    fill: 'none',
  },
};

/**
 * Creates a styled "no data" overlay renderer for AG Charts.
 */
export const createNoDataRenderer = (message: string) => {
  return () =>
    `<div style="display: flex; justify-content: center; align-items: center; width: 100%; height: 100%;"><span style="font-family: Inter, sans-serif;">${message}</span></div>`;
};
```

---

## Complete Bar Chart Example

```vue
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { AgCharts } from 'ag-charts-vue3';
import type { AgChartOptions } from 'ag-charts-enterprise';
import { agChartsBaseOptions, createNoDataRenderer } from '@/lib/agCharts';
import 'ag-charts-enterprise';

interface ActivityData {
  period: string;
  count: number;
}

const props = defineProps<{
  data: ActivityData[];
  loading?: boolean;
}>();

// Responsive label styling
const screenWidth = ref(window.innerWidth);

const updateScreenWidth = () => {
  screenWidth.value = window.innerWidth;
};

onMounted(() => {
  window.addEventListener('resize', updateScreenWidth);
});

onUnmounted(() => {
  window.removeEventListener('resize', updateScreenWidth);
});

const dynamicStyles = computed(() => {
  let rotation = 0;
  let fontSize = 11;

  if (
    screenWidth.value < 640 ||
    (screenWidth.value > 1024 && screenWidth.value < 1220)
  ) {
    rotation = -40;
    fontSize = 9;
  }

  return { rotation, fontSize };
});

const chartOptions = computed<AgChartOptions>(() => {
  const hasData = props.data.some((item) => item.count > 0);

  return {
    ...agChartsBaseOptions,
    data: hasData ? props.data : [],
    overlays: {
      noData: {
        renderer: createNoDataRenderer('No Activity Found'),
      },
    },
    series: [
      {
        type: 'bar',
        xKey: 'period',
        yKey: 'count',
        stroke: 'black',
        strokeWidth: 1,
        fill: 'hsl(var(--primary))',
      },
    ],
    axes: {
      x: {
        type: 'category',
        position: 'bottom',
        label: {
          rotation: dynamicStyles.value.rotation,
          fontSize: dynamicStyles.value.fontSize,
        },
      },
      y: {
        type: 'number',
        position: 'left',
        line: { enabled: false },
        tick: { enabled: false },
        label: { enabled: false },
        gridLine: { enabled: false },
      },
    },
  } as AgChartOptions;
});
</script>

<template>
  <div class="chart-container">
    <div class="chart-title">
      <h3>Activity Over Time</h3>
    </div>
    <ag-charts
      class="h-[90%] w-full"
      :options="chartOptions"
    />
  </div>
</template>

<style scoped>
.chart-container {
  width: 100%;
  height: 380px;
}

.chart-title {
  border-bottom: 1px solid var(--border);
  padding-bottom: 5px;
  margin-bottom: 5px;
}
</style>
```

---

## Complete Funnel Chart Example

```vue
<script setup lang="ts">
import { computed } from 'vue';
import { AgCharts } from 'ag-charts-vue3';
import type { AgChartOptions } from 'ag-charts-enterprise';
import { agChartsBaseOptions, createNoDataRenderer } from '@/lib/agCharts';
import 'ag-charts-enterprise';

interface FunnelStage {
  stage: string;
  count: number;
}

const props = defineProps<{
  data: FunnelStage[];
}>();

const chartOptions = computed<AgChartOptions>(() => {
  // Define stage colors from light to dark
  const fills = ['#E6EEFC', '#B3C8F7', '#7BA0EF', '#4D7AE8'];

  return {
    ...agChartsBaseOptions,
    data: props.data,
    overlays: {
      noData: {
        renderer: createNoDataRenderer('No Funnel Data Available'),
      },
    },
    series: [
      {
        type: 'funnel',
        stageKey: 'stage',
        valueKey: 'count',
        direction: 'horizontal',
        dropOff: { enabled: false },
        strokeWidth: 1,
        fills: fills.slice(0, props.data.length),
        spacingRatio: 0.1,
        label: {
          formatter: ({ datum }: { datum: { count: number } }): string => {
            if (datum.count === 0) return '';
            const firstCount = props.data[0]?.count ?? 0;
            const pct = firstCount !== 0 ? (datum.count / firstCount) * 100 : 0;
            return `${datum.count}\n(${pct.toFixed(0)}%)`;
          },
          color: 'black',
          fontWeight: 'bold',
        },
        stageLabel: {
          formatter: ({ value }: { value: string }) =>
            value.charAt(0).toUpperCase() + value.slice(1),
        },
      },
    ],
  } as AgChartOptions;
});
</script>

<template>
  <ag-charts class="h-full w-full" :options="chartOptions" />
</template>
```

---

## Google Fonts Technical Details

### Why It's Complex

AG Charts has privacy protections that prevent automatic loading of Google Fonts. The library requires explicit opt-in via `loadGoogleFonts: true` AND a special object syntax for the font family.

### The Special Syntax

```typescript
// CORRECT - AG Charts will load Inter from Google
fontFamily: [{ googleFont: 'Inter' }, 'sans-serif']

// WRONG - Uses system fallback, not Google Font
fontFamily: 'Inter, sans-serif'

// WRONG - Array of strings won't trigger Google Fonts
fontFamily: ['Inter', 'sans-serif']
```

### TypeScript Workaround

```typescript
const theme: AgChartTheme = {
  baseTheme: 'ag-default',
  params: {
    fontFamily: [{ googleFont: 'Inter' }, 'sans-serif'],
  },
};

const options = {
  theme,
  loadGoogleFonts: true,
} as AgChartOptions;  // Type assertion required
```

---

## Common Chart Configurations

### Hiding All Axes

```typescript
axes: {
  x: { type: 'category', visible: false },
  y: { type: 'number', visible: false },
}
```

### Clean Y-Axis (Numbers Only)

```typescript
axes: {
  y: {
    type: 'number',
    position: 'left',
    line: { enabled: false },
    tick: { enabled: false },
    gridLine: { enabled: false },
  },
}
```

### Responsive Label Rotation

```typescript
const dynamicStyles = computed(() => {
  const width = window.innerWidth;
  if (width < 640) {
    return { rotation: -45, fontSize: 8 };
  } else if (width < 1024) {
    return { rotation: -30, fontSize: 10 };
  }
  return { rotation: 0, fontSize: 11 };
});
```

---

## Troubleshooting

### Chart Not Rendering

1. Check that `ag-charts-enterprise` is imported
2. Verify parent container has height
3. Check browser console for errors

### Wrong Font

1. Verify `loadGoogleFonts: true` in options
2. Check theme uses `{ googleFont: 'Inter' }` syntax
3. Inspect element - font-family should show "Inter"

### TypeScript Errors

```typescript
// Error: Type '{ googleFont: string }' is not assignable...
// Fix: Add type assertion
} as AgChartOptions;
```

### No Data Overlay Not Appearing

```typescript
// Ensure data is empty array, not undefined
data: hasData ? actualData : [],  // correct
data: hasData ? actualData : undefined,  // wrong
```
