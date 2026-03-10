# Asset Management

Guide for handling images, icons, logos, and other assets.

## Directory Structure

```
src/assets/
|- icons/              # Custom SVG icons
|  |- pdf-icon.svg
|  |- doc-icon.svg
|  |- xls-icon.svg
|  \- generic-file.svg
|- img/                # Images and backgrounds
|  \- logo.png
\- logos/              # Brand logo variations
   |- logo-dark.svg
   \- logo-light.svg
```

## Import Patterns

### ES Module Import (Recommended)

The preferred way to import assets -- Vite processes and optimizes them:

```typescript
import logo from '@/assets/logos/logo-dark.svg';
import pdfIcon from '@/assets/icons/pdf-icon.svg';
```

```vue
<template>
  <img :src="logo" alt="App Logo" class="h-8" />
  <img :src="pdfIcon" alt="PDF" class="h-6 w-6" />
</template>
```

### Dynamic Import with Fallback

For conditional loading with fallback:

```typescript
import fallbackLogo from '@/assets/img/logo.png';

const logoSrc = computed(() => brandingStore.logoUrl ?? fallbackLogo);
```

```vue
<template>
  <img :src="logoSrc" :alt="logoAlt" class="h-8" />
</template>
```

## Icon System

### Lucide Vue Next (Primary)

**Package**: `lucide-vue-next`
**Usage**: Tree-shakeable imports for UI icons

```typescript
import {
  Search, X, Share2, Settings, Download,
  Archive, ArchiveRestore, Folder, House,
  ArrowUpDown, Check, Ellipsis,
} from 'lucide-vue-next';
```

**Template Usage**:
```vue
<Search class="h-5 w-5 text-muted-foreground" />
<Settings class="h-4 w-4 text-foreground" />
```

**Sizing Convention**:
- Navigation icons: `h-6 w-6`
- Action icons: `h-5 w-5`
- Inline icons: `h-4 w-4`

### Custom SVG Icons

For icons not in Lucide (file types, custom UI):

```typescript
import pdfIcon from '@/assets/icons/pdf-icon.svg';
```

### File Type Icon Map

Create a map-based lookup for file type icons:

```typescript
// src/constants/fileIconMap.ts
import pdfIcon from '@/assets/icons/pdf-icon.svg';
import docIcon from '@/assets/icons/doc-icon.svg';
import genericIcon from '@/assets/icons/generic-file.svg';

export const fileTypeIconMap = new Map([
  ['application/pdf', pdfIcon],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', docIcon],
  // ... more mappings
  ['', genericIcon],  // Fallback
]);
```

**Usage**:
```vue
<script setup>
import { fileTypeIconMap } from '@/constants/fileIconMap';

const props = defineProps<{ type: string }>();
const iconSrc = computed(() =>
  fileTypeIconMap.get(props.type) || fileTypeIconMap.get('')
);
</script>

<template>
  <img :src="iconSrc" alt="file" class="h-6 w-6" />
</template>
```

## Adding New Assets

### Adding Custom Icons

1. **Design**: Export SVG from design tool with clean paths
2. **Optimize**: Use SVGO or similar to minimize file size
3. **Save**: Place in `src/assets/icons/`
4. **Import**: Use ES module import pattern

### Adding Images

1. **Optimize**: Compress images appropriately
2. **Save**: Place in `src/assets/img/`
3. **Import**: Use ES module import

## Vite Asset Processing

### Import Types

```typescript
// Processed as URL (string)
import logoUrl from '@/assets/logos/logo.svg';
// logoUrl = "/assets/logo-abc123.svg"

// Raw content (add ?raw)
import logoSvg from '@/assets/logos/logo.svg?raw';
// logoSvg = "<svg>...</svg>"
```

### Build Output

- SVG/PNG/JPG imports become hashed URLs
- Cache busting via content hash
- Assets under 4KB are inlined as base64
- Larger assets are copied to `dist/assets/`

## Responsive Images

```vue
<template>
  <picture>
    <source media="(min-width: 1024px)" :srcset="desktopImage" />
    <source media="(min-width: 640px)" :srcset="tabletImage" />
    <img :src="mobileImage" alt="Responsive image" class="w-full" />
  </picture>
</template>
```

## Best Practices

### DO

1. Use ES module imports for assets needed in components
2. Use Lucide icons when available (tree-shakeable)
3. Use `@/` path alias for all asset imports
4. Optimize SVGs before adding to codebase
5. Use computed with fallback for dynamic brand assets

### DON'T

1. Don't hardcode asset URLs in templates when imports are possible
2. Don't add large assets without optimization
3. Don't create duplicate icons -- check Lucide first
4. Don't use public/ directory unless direct URL access is needed
5. Don't inline large SVGs in templates -- import as files
