---
name: design-system
description: "Design system reference: color tokens, typography, component mappings, icon system, radius tokens, and asset handling. Use when choosing Tailwind classes for brand colors, mapping a UI element to a shadcn-vue component, referencing typography scales, implementing responsive layouts, or looking up icon imports."
allowed-tools: Read, Grep, Glob
references:
  - token-mappings.md
  - component-mappings.md
  - asset-management.md
---

# Design System Reference

Design system tokens, component mappings, and implementation patterns for Vue 3 + Tailwind CSS.

## Core Principles

**Token Alignment**: Design tokens map to CSS custom properties in `src/styles/main.css`.

**Component Reuse**: Always check for existing shadcn-vue components before creating new ones.

**Semantic Colors**: Use CSS variable-based semantic colors for theme support (light/dark mode).

## Quick Reference

### Color Tokens

Define your brand colors in `src/styles/main.css` using Tailwind CSS 4's `@theme inline` directive:

```css
@theme inline {
  /* Brand Colors -- customize these for your project */
  --color-brand-primary: #0042e0;
  --color-brand-secondary: #333d57;
  --color-brand-dark: #000d2d;

  /* Grey Scale */
  --color-grey-100: #f8f8f8;
  --color-grey-200: #e3e4e9;
  --color-grey-300: #caccd4;
  --color-grey-700: #656c81;

  /* Status Colors */
  --color-red: #b00000;
  --color-yellow: #dcb126;
  --color-green: #6ca467;
  --color-purple: #8719cb;
}
```

| Token | Tailwind Class | Usage |
|-------|----------------|-------|
| Brand Primary | `bg-brand-primary`, `text-brand-primary` | Primary CTAs, links |
| Brand Secondary | `text-brand-secondary` | Body text |
| Brand Dark | `text-brand-dark`, `bg-brand-dark` | Headings, dark backgrounds |
| Grey 100 | `bg-grey-100` | Light backgrounds |
| Grey 200 | `border-grey-200` | Borders, dividers |
| Grey 300 | `border-grey-300` | Input borders |
| Grey 700 | `text-grey-700` | Secondary text |
| Red | `text-red`, `bg-red` | Errors, destructive |
| Yellow | `text-yellow` | Warnings |
| Green | `text-green` | Success |

### Semantic Color Tokens (Theme-Aware)

For components that need light/dark mode support, use semantic tokens:

| Semantic Token | Tailwind Class | Light Mode | Dark Mode |
|---------------|----------------|------------|-----------|
| `--background` | `bg-background` | White | Near black |
| `--foreground` | `text-foreground` | Dark text | Near white |
| `--primary` | `bg-primary`, `text-primary` | Brand primary | Brand primary |
| `--muted` | `bg-muted` | Light grey | Dark grey |
| `--muted-foreground` | `text-muted-foreground` | Grey 700 | Light grey |
| `--border` | `border-border` | Grey 200 | Dark grey |
| `--destructive` | `text-destructive` | Red | Red |
| `--card` | `bg-card` | White | Dark surface |

### UI Element to Component Mapping

| UI Element | Vue Component | Import Path |
|---------------|---------------|-------------|
| Primary Button | `<Button variant="primary">` | `@/components/ui/button` |
| Secondary Button | `<Button variant="secondary">` | `@/components/ui/button` |
| Outline Button | `<Button variant="outline">` | `@/components/ui/button` |
| Destructive Button | `<Button variant="destructive">` | `@/components/ui/button` |
| Ghost Button | `<Button variant="ghost">` | `@/components/ui/button` |
| Link Button | `<Button variant="link">` | `@/components/ui/button` |
| Text Input | `<Input />` | `@/components/ui/input` |
| Card | `<Card><CardContent>...</CardContent></Card>` | `@/components/ui/card` |
| Dialog/Modal | `<Dialog>...</Dialog>` | `@/components/ui/dialog` |
| Drawer | `<Drawer>...</Drawer>` | `@/components/ui/drawer` |
| Dropdown Menu | `<DropdownMenu>...</DropdownMenu>` | `@/components/ui/dropdown-menu` |
| Select | `<Select>...</Select>` | `@/components/ui/select` |
| Checkbox | `<Checkbox />` | `@/components/ui/checkbox` |
| Toast | `toast({ title, description })` | `@/components/ui/toast` |
| Tooltip | `<Tooltip><TooltipTrigger>...</TooltipTrigger>...</Tooltip>` | `@/components/ui/tooltip` |
| Skeleton | `<Skeleton class="h-4 w-[200px]" />` | `@/components/ui/skeleton` |
| Badge | `<Badge variant="default">...</Badge>` | `@/components/ui/badge` |

### Typography Scale

| Style | HTML Element | CSS/Tailwind | Font |
|-------------|--------------|--------------|------|
| Heading 1 | `<h1>` | `text-2xl font-serif` | Serif font, 32px |
| Heading 2 | `<h2>` | `text-2xl font-semibold` | Sans font, 24px |
| Heading 3 | `<h3>` | `text-lg font-bold` | Sans font, 18px |
| Heading 4 | `<h4>` | `text-sm font-semibold` | Sans font, 14px |
| Body Large | `<p>` | `body-lg` or `text-lg` | Sans font, 18px |
| Body | `<p>` | `body-base` or `text-base` | Sans font, 16px |
| Body Small | `<p>` | `body-sm` or `text-sm` | Sans font, 14px |
| Selected | `<span>` | `body-selected` | Sans font, 14px, semibold |

### Typography CSS Utilities

Define custom typography utilities in `src/styles/main.css`:

```css
@utility body-lg {
  @apply font-sans text-lg font-normal not-italic;
}

@utility body-base {
  @apply font-sans text-base font-normal not-italic;
}

@utility body-sm {
  @apply font-sans text-sm font-normal not-italic;
}

@utility body-selected {
  @apply font-sans text-sm font-semibold not-italic;
}
```

### Font Families

```css
@theme inline {
  --font-serif: 'Lora', serif;     /* Display headings */
  --font-sans: 'Inter', sans-serif; /* Body text, UI */
}
```

### Radius Tokens

| Size | CSS Variable | Value |
|--------------|--------------|-------|
| xs | `--radius-xs` | 4px |
| sm | `--radius-sm` | 6px |
| md | `--radius-md` | 8px |
| lg / default | `--radius-lg` | 10px |
| xl | `--radius-xl` | 14px |

```css
@theme inline {
  --radius: 0.625rem;
  --radius-xs: calc(var(--radius) - 6px);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}
```

## Icon System

### Lucide Icons (Primary)

```typescript
import { Search, X, Share2, Settings, Download } from 'lucide-vue-next';
```

```vue
<Search class="h-5 w-5 text-muted-foreground" />
```

**Common Icons**: Search, X, Share2, Download, Settings, Settings2, Archive, ArchiveRestore, Folder, House, ArrowUpDown, Check, Ellipsis, ChevronDown, ChevronRight, Plus, Minus, Pencil, Trash2, Copy, ExternalLink, Calendar, User, Users, Mail, Phone, Building2

**Sizing Convention**:
- Navigation icons: `h-6 w-6`
- Action icons: `h-5 w-5`
- Inline icons: `h-4 w-4`

### Custom File Icons

```typescript
import { fileTypeIconMap } from '@/constants/fileIconMap';
```

```vue
<img :src="fileTypeIconMap.get(file.type)" alt="file" class="h-6 w-6" />
```

## Design-to-Code Workflow

### Step 1: Map Visual Properties to Tokens

```
Fill: primary color -> bg-primary
Text: dark color -> text-foreground
Border: light grey -> border-border
Radius: 10px -> rounded-lg (--radius-lg)
```

### Step 2: Check Existing Components

Search before creating:

```bash
ls src/components/ui/
ls src/components/app/
```

### Step 3: Implement with Design System

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  title: string;
  class?: string;
}

const props = defineProps<Props>();
</script>

<template>
  <Card :class="cn('border-border', props.class)">
    <CardHeader>
      <CardTitle class="text-foreground">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent>
      <slot />
      <Button variant="primary">Action</Button>
    </CardContent>
  </Card>
</template>
```

## Responsive Implementation

### Mobile-First Pattern

```vue
<template>
  <div class="w-full sm:w-1/2 lg:w-1/3 xl:w-1/4">
    <span class="block md:hidden">Mobile view</span>
    <span class="hidden md:block">Desktop view</span>
  </div>
</template>
```

### Breakpoints

| Prefix | Min Width | Typical Device |
|--------|-----------|----------------|
| (none) | 0px | Mobile (default) |
| `sm:` | 640px | Small tablets |
| `md:` | 768px | Tablets |
| `lg:` | 1024px | Laptops |
| `xl:` | 1280px | Desktops |
| `2xl:` | 1536px | Large screens |

### JavaScript Breakpoint Detection

```typescript
import { useResponsive } from '@/composables/useResponsive';

const { isMobile, isDesktop } = useResponsive();
```

## Dark Mode Configuration

Define light and dark mode tokens in `src/styles/main.css`:

```css
:root {
  --background: oklch(100% 0 0deg);
  --foreground: var(--color-brand-dark);
  --primary: var(--color-brand-primary);
  --card: oklch(100% 0 0deg);
  --border: var(--color-grey-200);
  --muted: var(--color-grey-100);
  --muted-foreground: var(--color-grey-700);
  --destructive: var(--color-red);
}

.dark {
  --background: oklch(14.5% 0 0deg);
  --foreground: oklch(98.5% 0 0deg);
  --primary: var(--color-brand-primary);
  --card: oklch(20% 0 0deg);
  --border: oklch(30% 0 0deg);
  --muted: oklch(20% 0 0deg);
  --muted-foreground: oklch(70% 0 0deg);
  --destructive: var(--color-red);
}
```

## Critical Conventions

### MUST Follow

1. **Brand Colors**: Define your tokens in `main.css`, use them consistently
2. **`cn()` Utility**: Merge classes with `cn()` from `@/lib/utils`
3. **Path Alias**: `@/` for all src imports
4. **shadcn-vue CLI**: `npx shadcn-vue add <component>`
5. **Composition API**: `<script setup lang="ts">` exclusively
6. **TypeScript**: No `any` types
7. **Semantic Colors**: Use `text-foreground`, `bg-background` for theme-aware components

### DON'T

```vue
<!-- WRONG: Hardcoded colors that won't adapt to themes -->
<div class="text-black bg-white border-gray-200" />

<!-- CORRECT: Semantic tokens that adapt to light/dark -->
<div class="text-foreground bg-background border-border" />
```

## Asset Handling

### Logo Import

```typescript
import logo from '@/assets/logos/logo.svg';
```

### Dynamic Asset with Fallback

```typescript
import fallbackLogo from '@/assets/img/logo.png';
const logoSrc = computed(() => brandingStore.logoUrl ?? fallbackLogo);
```

## Related Skills

- **`vue3-patterns`** - Vue 3 Composition API patterns
- **`ui-component-library`** - shadcn-vue component usage
- **`typescript-patterns`** - TypeScript conventions
- **`storybook-testing`** - Testing with Storybook interaction tests
