# Design Token Mappings

Comprehensive mapping between design tokens and the codebase implementation.

## Color Token Definitions

**Source File**: `src/styles/main.css`

Design tokens are defined using Tailwind CSS 4's `@theme inline` directive as CSS custom properties:

```css
@theme inline {
  /* Brand Colors -- customize for your project */
  --color-brand-primary: #0042e0;
  --color-brand-secondary: #333d57;
  --color-brand-dark: #000d2d;
  --color-brand-light-100: #ccd9f9;
  --color-brand-light-200: #88a7f1;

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

## Complete Color Reference

### Primary Brand Colors

| Token Name | Hex Value | CSS Variable | Tailwind Classes | Usage |
|------------|-----------|--------------|------------------|-------|
| **Brand Primary** | `#0042e0` | `--color-brand-primary` | `text-brand-primary`, `bg-brand-primary` | Primary CTAs, links, brand actions |
| **Brand Secondary** | `#333d57` | `--color-brand-secondary` | `text-brand-secondary` | Body text, default content |
| **Brand Dark** | `#000d2d` | `--color-brand-dark` | `text-brand-dark`, `bg-brand-dark` | Headings, dark backgrounds |

### Grey Scale

| Token Name | Hex Value | CSS Variable | Tailwind Classes | Usage |
|------------|-----------|--------------|------------------|-------|
| **Grey 100** | `#f8f8f8` | `--color-grey-100` | `bg-grey-100` | Light backgrounds, subtle surfaces |
| **Grey 200** | `#e3e4e9` | `--color-grey-200` | `border-grey-200` | Borders, dividers, separators |
| **Grey 300** | `#caccd4` | `--color-grey-300` | `border-grey-300` | Input borders, muted elements |
| **Grey 700** | `#656c81` | `--color-grey-700` | `text-grey-700` | Secondary text, icons, placeholders |

### Status Colors

| Token Name | Hex Value | CSS Variable | Tailwind Classes | Usage |
|------------|-----------|--------------|------------------|-------|
| **Red** | `#b00000` | `--color-red` | `text-red`, `bg-red` | Errors, delete actions, destructive operations |
| **Yellow** | `#dcb126` | `--color-yellow` | `text-yellow`, `bg-yellow` | Warnings, caution states |
| **Green** | `#6ca467` | `--color-green` | `text-green`, `bg-green` | Success messages, positive actions |
| **Purple** | `#8719cb` | `--color-purple` | `text-purple`, `bg-purple` | Accent elements, special highlights |

## Typography Tokens

### Font Families

**Source File**: `src/styles/main.css`

```css
@theme inline {
  --font-serif: 'Lora', serif;     /* Display headings */
  --font-sans: 'Inter', sans-serif; /* Body text, UI */
}
```

| Font | CSS Variable | Tailwind Class | Usage |
|------|--------------|----------------|-------|
| Lora | `--font-serif` | `font-serif` | h1 headings only |
| Inter | `--font-sans` | `font-sans` | Everything else |

### Typography Scale

| Element | Font | Size | Weight | Color |
|---------|------|------|--------|-------|
| `h1` | Lora (serif) | 2rem (32px) | 400 | foreground |
| `h2` | Inter (sans) | 1.5rem (24px) | 600 | foreground |
| `h3` | Inter (sans) | 1.125rem (18px) | 700 | foreground |
| `h4` | Inter (sans) | 0.875rem (14px) | 600 | foreground |
| `body` | Inter (sans) | 1rem (16px) | 400 | foreground |

### Custom Typography Utilities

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

## Spacing & Sizing Tokens

### Border Radius

```css
@theme inline {
  --radius: 0.625rem;
  --radius-xs: calc(var(--radius) - 6px);    /* 4px */
  --radius-sm: calc(var(--radius) - 4px);    /* 6px */
  --radius-md: calc(var(--radius) - 2px);    /* 8px */
  --radius-lg: var(--radius);                /* 10px */
  --radius-xl: calc(var(--radius) + 4px);    /* 14px */
}
```

| Size | Pixel Value | CSS Variable | Tailwind Class |
|------|-------------|--------------|----------------|
| Extra Small | 4px | `--radius-xs` | `rounded-xs` |
| Small | 6px | `--radius-sm` | `rounded-sm` |
| Medium | 8px | `--radius-md` | `rounded-md` |
| Large (Default) | 10px | `--radius-lg` | `rounded-lg` |
| Extra Large | 14px | `--radius-xl` | `rounded-xl` |
| Full | 9999px | - | `rounded-full` |

### Shadows

```css
@theme inline {
  --shadow-md: 0 0 10px 0 rgba(0, 0, 0, 0.1);
}
```

## Dark Mode Tokens

Dark mode is defined using `.dark` class selector with OKLCH color space:

```css
:root {
  --background: oklch(100% 0 0deg);
  --foreground: var(--color-brand-dark);
  --card: oklch(100% 0 0deg);
  --primary: var(--color-brand-primary);
  --destructive: var(--color-red);
  --border: var(--color-grey-200);
  --muted: var(--color-grey-100);
  --muted-foreground: var(--color-grey-700);
}

.dark {
  --background: oklch(14.5% 0 0deg);
  --foreground: oklch(98.5% 0 0deg);
  --card: oklch(20% 0 0deg);
  --primary: var(--color-brand-primary);
  --destructive: var(--color-red);
  --border: oklch(30% 0 0deg);
  --muted: oklch(20% 0 0deg);
  --muted-foreground: oklch(70% 0 0deg);
}
```

| Token | Light Mode | Dark Mode |
|-------|------------|-----------|
| `--background` | White | Near black |
| `--foreground` | Brand dark | Near white |
| `--card` | White | Dark grey |
| `--primary` | Brand primary | Brand primary |
| `--destructive` | Red | Red |
| `--border` | Grey 200 | Dark grey |
| `--muted` | Grey 100 | Dark grey |
| `--muted-foreground` | Grey 700 | Light grey |

## Design-to-Code Translation

### Backgrounds

| Design Property | Tailwind Class |
|----------------|----------------|
| Light background | `bg-grey-100` or `bg-muted` |
| Primary fill | `bg-brand-primary` or `bg-primary` |
| White | `bg-white` or `bg-background` |
| Transparent | `bg-transparent` |

### Text

| Design Property | Tailwind Class |
|----------------|----------------|
| Body text | `text-brand-secondary` or `text-foreground` |
| Heading text | `text-brand-dark` or `text-foreground` |
| Secondary text | `text-grey-700` or `text-muted-foreground` |

### Borders

| Design Property | Tailwind Class |
|----------------|----------------|
| Default border | `border border-grey-200` or `border border-border` |
| Input border | `border border-grey-300` |
| Primary border | `border border-brand-primary` |

### Opacity

For semi-transparent colors, use Tailwind opacity modifiers:
- 90% opacity: `bg-brand-primary/90`
- 50% opacity: `text-foreground/50`
- 10% opacity (hover states): `hover:bg-primary/10`
