---
name: ui-component-library
description: "shadcn-vue component usage patterns, CLI-based installation, Tailwind integration, and accessibility best practices. Use when adding UI components, buttons, dialogs, or form elements."
allowed-tools: Read, Grep, Glob, Bash
references: []
---

# UI Component Library

Complete guide to using shadcn-vue components in a Vue 3 + Tailwind CSS project.

## Core Principles

- **CLI-Based**: NOT an npm package. Use `npx shadcn-vue add`
- **Customizable**: Components are source code in `src/components/ui/`
- **Tailwind First**: Built with Tailwind CSS utilities
- **Accessible**: Components follow WAI-ARIA patterns

---

## Quick Reference

### CLI Commands

```bash
npx shadcn-vue add                    # Interactive CLI
npx shadcn-vue add button             # Add specific component
npx shadcn-vue add button card dialog # Add multiple
npm run lint:fix                      # Always lint after adding
```

### Common Imports

```typescript
// Button
import { Button } from '@/components/ui/button';

// Card
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';

// Form inputs
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Dialogs (ALWAYS include DialogDescription for accessibility)
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';

// Sheet (ALWAYS include SheetDescription for accessibility)
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';

// Drawer (ALWAYS include DrawerDescription for accessibility)
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';

// Other
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
```

### Component Quick Reference

| Component | Key Variants | Usage |
|-----------|--------------|-------|
| **Button** | default, destructive, outline, ghost, link | `<Button variant="destructive">` |
| **Badge** | default, secondary, destructive, outline | `<Badge variant="secondary">` |
| **Dialog** | - | `<Dialog v-model:open="isOpen">` |
| **Select** | - | `<Select v-model="value">` |
| **Input** | - | `<Input v-model="text" />` |
| **Card** | - | `<Card><CardHeader>...</Card>` |

### Button Sizes

```vue
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

---

## Essential Patterns

### Basic Card

```vue
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### Card with Actions

```vue
<Card>
  <CardHeader>
    <div class="flex items-center justify-between">
      <div>
        <CardTitle>{{ item.name }}</CardTitle>
        <CardDescription>{{ item.description }}</CardDescription>
      </div>
      <Badge :variant="statusVariant">{{ item.status }}</Badge>
    </div>
  </CardHeader>
  <CardContent>
    <dl class="space-y-2">
      <div class="flex justify-between">
        <dt class="text-muted-foreground">Amount</dt>
        <dd class="font-semibold">{{ formatCurrency(item.amount) }}</dd>
      </div>
    </dl>
  </CardContent>
  <CardFooter class="flex gap-2">
    <Button @click="handleView">View Details</Button>
    <Button variant="outline" @click="handleEdit">Edit</Button>
  </CardFooter>
</Card>
```

### Input with Label

```vue
<div class="space-y-2">
  <Label for="email">Email</Label>
  <Input id="email" type="email" v-model="email" />
</div>
```

### Dialog

```vue
<Dialog v-model:open="isOpen">
  <DialogTrigger as-child>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
      <!-- REQUIRED: Always include DialogDescription for accessibility -->
      <DialogDescription class="sr-only">
        Description for screen readers.
      </DialogDescription>
    </DialogHeader>
    <div class="py-4">Content</div>
    <DialogFooter>
      <Button variant="outline" @click="isOpen = false">Cancel</Button>
      <Button @click="confirm">Confirm</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**REQUIRED**: All modals (Dialog, Sheet, Drawer) must include both Title and Description components. Use `class="sr-only"` if description should be visually hidden.

### Select

```vue
<Select v-model="selectedStatus">
  <SelectTrigger>
    <SelectValue placeholder="Select status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="pending">Pending</SelectItem>
    <SelectItem value="closed">Closed</SelectItem>
  </SelectContent>
</Select>
```

### Badge Variants

```vue
<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="outline">Outline</Badge>
```

### Button with Loading State

```vue
<Button :disabled="isLoading">
  <LoaderIcon v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
  {{ isLoading ? 'Saving...' : 'Save' }}
</Button>
```

### Button with Icon

```vue
<Button>
  <PlusIcon class="mr-2 h-4 w-4" />
  Add Item
</Button>
```

---

## Accessibility Essentials

### Labels Required for Inputs

```vue
<!-- CORRECT -->
<Label for="name">Name</Label>
<Input id="name" />

<!-- WRONG -- Don't rely on placeholder -->
<Input placeholder="Name" />
```

### Icon Buttons Need aria-label

```vue
<Button aria-label="Close">
  <XIcon />
</Button>
```

### All Modals Need Title AND Description

```vue
<Dialog>
  <DialogContent>
    <DialogTitle>Title</DialogTitle>
    <DialogDescription class="sr-only">Description</DialogDescription>
  </DialogContent>
</Dialog>
```

Missing descriptions cause console warnings and accessibility failures.

### ARIA Attributes

```vue
<!-- Live regions -->
<div role="alert" aria-live="polite">
  <p class="text-destructive">{{ error }}</p>
</div>

<!-- Expanded states -->
<button :aria-expanded="isOpen" @click="isOpen = !isOpen">
  Toggle Menu
</button>
```

### Semantic HTML

```vue
<!-- CORRECT -->
<nav><!-- Navigation --></nav>
<main><!-- Content --></main>
<button type="button">Click Me</button>

<!-- WRONG -->
<div class="nav"><!-- Links --></div>
<div class="button" @click="...">Click Me</div>
```

### Screen Reader Only Content

```vue
<button>
  <TrashIcon class="h-4 w-4" />
  <span class="sr-only">Delete item</span>
</button>
```

### Focus Management

```typescript
const firstInput = ref<HTMLInputElement | null>(null);

onMounted(() => {
  firstInput.value?.focus();
});
```

```vue
<button class="focus:outline-none focus:ring-2 focus:ring-ring">
  Accessible Focus
</button>
```

---

## Form Layout Pattern

```vue
<form @submit.prevent="handleSubmit" class="space-y-6">
  <div class="space-y-4">
    <div class="space-y-2">
      <Label for="name">Name *</Label>
      <Input id="name" v-model="form.name" required />
      <p v-if="errors.name" class="text-destructive text-sm">
        {{ errors.name }}
      </p>
    </div>

    <div class="space-y-2">
      <Label for="description">Description</Label>
      <Textarea id="description" v-model="form.description" />
    </div>
  </div>

  <div class="flex gap-2 justify-end">
    <Button type="button" variant="outline" @click="handleCancel">
      Cancel
    </Button>
    <Button type="submit" :disabled="isSubmitting">
      {{ isSubmitting ? 'Saving...' : 'Save' }}
    </Button>
  </div>
</form>
```

---

## Best Practices

### DO

- **Add via CLI**: `npx shadcn-vue add`
- **Lint after adding**: `npm run lint:fix`
- **Import from @/components/ui/**: Use path alias
- **Use semantic colors**: Design-system tokens (`text-foreground`, `bg-primary`, etc.)
- **Include accessibility**: Labels and ARIA attributes

### DON'T

- **Never install as npm package**: CLI-based only
- **Never skip labels**: Required for accessibility
- **Never inline styles**: Use Tailwind utilities
- **Never skip DialogDescription/SheetDescription**: Required for a11y

---

## Related Skills

- **`vue3-patterns`** - Vue 3 Composition API for shadcn-vue components
- **`storybook-testing`** - Testing component behavior
- **`typescript-patterns`** - Type-safe component usage
- **`form-validation`** - VeeValidate + Zod form patterns with shadcn-vue fields
