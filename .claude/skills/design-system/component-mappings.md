# Component Mappings

Complete mapping from design elements to Vue components.

## UI Component Library (shadcn-vue)

**Location**: `src/components/ui/`
**Installation**: CLI-based (`npx shadcn-vue add <component>`)

### Buttons

**File**: `src/components/ui/button/Button.vue`

| Design Element | Vue Component | Props |
|---------------|---------------|-------|
| Primary Button | `<Button variant="primary">` | - |
| Secondary Button | `<Button variant="secondary">` | - |
| Outline Button | `<Button variant="outline">` | - |
| Destructive Button | `<Button variant="destructive">` | - |
| Link Button | `<Button variant="link">` | - |
| Ghost Button | `<Button variant="ghost">` | - |
| Small Button | `<Button size="sm">` | - |
| Large Button | `<Button size="lg">` | - |
| Icon Button | `<Button size="icon">` | - |
| Disabled Button | `<Button disabled>` | - |

**Example**:
```vue
<script setup>
import { Button } from '@/components/ui/button';
</script>

<template>
  <Button variant="primary" size="default">Click Me</Button>
</template>
```

**Variant Styles** (customize in your CVA config):
```typescript
{
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  outline: 'border border-input bg-background hover:bg-accent',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  link: 'text-primary underline-offset-4 hover:underline',
}
```

### Cards

**File**: `src/components/ui/card/`

| Design Element | Vue Component |
|---------------|---------------|
| Card Container | `<Card>` |
| Card Header | `<CardHeader>` |
| Card Title | `<CardTitle>` |
| Card Description | `<CardDescription>` |
| Card Content | `<CardContent>` |
| Card Footer | `<CardFooter>` |

**Example**:
```vue
<script setup>
import {
  Card, CardHeader, CardTitle,
  CardDescription, CardContent, CardFooter
} from '@/components/ui/card';
</script>

<template>
  <Card class="border-border">
    <CardHeader>
      <CardTitle class="text-foreground">Title</CardTitle>
      <CardDescription class="text-muted-foreground">Description</CardDescription>
    </CardHeader>
    <CardContent>
      <p>Content here</p>
    </CardContent>
    <CardFooter>
      <Button variant="primary">Action</Button>
    </CardFooter>
  </Card>
</template>
```

### Form Inputs

| Design Element | Vue Component | File |
|---------------|---------------|------|
| Text Input | `<Input />` | `input/Input.vue` |
| Textarea | `<Textarea />` | `textarea/` |
| Select | `<Select>` | `select/` |
| Combobox | `<Combobox>` | `combobox/` |
| Checkbox | `<Checkbox />` | `checkbox/` |
| Radio Group | `<RadioGroup>` | `radio-group/` |
| Date Picker | `<DatePicker />` | `date-picker/` |

**Input Example**:
```vue
<script setup>
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
</script>

<template>
  <div class="space-y-2">
    <Label for="email">Email</Label>
    <Input id="email" type="email" placeholder="Enter email" />
  </div>
</template>
```

**Select Example**:
```vue
<script setup>
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
</script>

<template>
  <Select>
    <SelectTrigger class="w-[200px]">
      <SelectValue placeholder="Select option" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="opt1">Option 1</SelectItem>
      <SelectItem value="opt2">Option 2</SelectItem>
    </SelectContent>
  </Select>
</template>
```

### Dialogs & Overlays

| Design Element | Vue Component | File |
|---------------|---------------|------|
| Modal Dialog | `<Dialog>` | `dialog/` |
| Drawer (side panel) | `<Drawer>` | `drawer/` |
| Sheet (bottom/side) | `<Sheet>` | `sheet/` |
| Alert Dialog | `<AlertDialog>` | `alert-dialog/` |
| Tooltip | `<Tooltip>` | `tooltip/` |
| Popover | `<Popover>` | `popover/` |

**Dialog Example**:
```vue
<script setup>
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button>Open Dialog</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Dialog Title</DialogTitle>
        <DialogDescription>Dialog description text</DialogDescription>
      </DialogHeader>
      <div>Content here</div>
      <DialogFooter>
        <Button variant="outline">Cancel</Button>
        <Button variant="primary">Confirm</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

### Navigation & Menus

| Design Element | Vue Component | File |
|---------------|---------------|------|
| Dropdown Menu | `<DropdownMenu>` | `dropdown-menu/` |
| Context Menu | `<ContextMenu>` | `context-menu/` |
| Navigation Menu | `<NavigationMenu>` | `navigation-menu/` |
| Tabs | `<Tabs>` | `tabs/` |
| Breadcrumb | `<Breadcrumb>` | `breadcrumb/` |
| Sidebar | `<Sidebar>` | `sidebar/` |

**Dropdown Menu Example**:
```vue
<script setup>
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Ellipsis } from 'lucide-vue-next';
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="ghost" size="icon">
        <Ellipsis class="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>Edit</DropdownMenuItem>
      <DropdownMenuItem>Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
```

### Feedback & Status

| Design Element | Vue Component | File |
|---------------|---------------|------|
| Alert Banner | `<Alert>` | `alert/` |
| Toast Notification | `toast()` function | `toast/` via Sonner |
| Progress Bar | `<Progress />` | `progress/` |
| Skeleton Loader | `<Skeleton />` | `skeleton/` |
| Badge/Tag | `<Badge>` | `badge/` |

**Toast Example**:
```typescript
import { toast } from '@/components/ui/toast';

toast({ title: 'Success', description: 'Changes saved.' });
toast({ title: 'Error', description: 'Something went wrong.', variant: 'destructive' });
```

### Data Display

| Design Element | Vue Component | File |
|---------------|---------------|------|
| Table | `<Table>` | `table/` |
| Avatar | `<Avatar>` | `avatar/` |
| Calendar | `<Calendar>` | `calendar/` |
| Separator/Divider | `<Separator />` | `separator/` |

## Icon Mapping

### Lucide Icons

**Package**: `lucide-vue-next`

| Icon | Lucide Import |
|------|---------------|
| Search/Magnifier | `Search` |
| Close/X | `X` |
| Share | `Share2` |
| Download | `Download` |
| Settings Gear | `Settings` |
| Settings Sliders | `Settings2` |
| Archive | `Archive` |
| Unarchive | `ArchiveRestore` |
| Folder | `Folder` |
| Home | `House` |
| Sort | `ArrowUpDown` |
| Checkmark | `Check` |
| More/Ellipsis | `Ellipsis` |
| Chevron Down | `ChevronDown` |
| Chevron Right | `ChevronRight` |
| Plus | `Plus` |
| Minus | `Minus` |
| Edit/Pencil | `Pencil` |
| Trash/Delete | `Trash2` |
| Copy | `Copy` |
| External Link | `ExternalLink` |
| Calendar | `Calendar` |
| User | `User` |
| Users/Group | `Users` |
| Email/Mail | `Mail` |
| Phone | `Phone` |
| Building | `Building2` |

**Usage**:
```vue
<script setup>
import { Search, Settings, Ellipsis } from 'lucide-vue-next';
</script>

<template>
  <Search class="h-5 w-5 text-muted-foreground" />
  <Settings class="h-4 w-4 text-foreground" />
  <Ellipsis class="h-4 w-4" />
</template>
```

## Form Validation (VeeValidate + Zod)

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const schema = toTypedSchema(z.object({
  email: z.string().email('Invalid email'),
  name: z.string().min(2, 'Name too short'),
}));

const { handleSubmit } = useForm({ validationSchema: schema });

const onSubmit = handleSubmit((values) => {
  // Handle form submission
});
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input v-bind="componentField" type="email" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>
    <Button type="submit" variant="primary">Submit</Button>
  </form>
</template>
```

## Layout Patterns

### Page Layout

```vue
<template>
  <div class="flex h-screen">
    <Sidebar />
    <main class="flex-1 overflow-auto bg-muted p-6">
      <h1 class="text-foreground mb-6">Page Title</h1>
      <slot />
    </main>
  </div>
</template>
```

### Card Grid Layout

```vue
<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <Card v-for="item in items" :key="item.id">
      <CardContent>{{ item.name }}</CardContent>
    </Card>
  </div>
</template>
```
