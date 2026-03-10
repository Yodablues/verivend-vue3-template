---
name: form-validation
description: "Form validation patterns with VeeValidate 4 and Zod schemas. Use when creating forms, implementing validation, or handling form submission."
allowed-tools: Read, Grep, Glob
references: []
---

# Form Validation Patterns

Comprehensive patterns for form validation using VeeValidate 4 and Zod.

## Core Principles

**VeeValidate 4 + Zod**: Always use together for type-safe validation.

**shadcn-vue Field Components**: Use `VeeField` (from vee-validate, aliased as `Field as VeeField`), `Field`, `FieldLabel`, `FieldError` (from `@/components/ui/field`).

**Accessibility First**: Every input must have an associated label. Use `:aria-invalid="!!errors.length"` on form controls and `:data-invalid="!!errors.length"` on `Field` wrappers.

**User-Friendly Errors**: Never show technical error messages.

## Validation Workflow

After creating a form, validate with this feedback loop:

```
Form Validation Checklist:
- [ ] Step 1: Define Zod schema with user-friendly error messages
- [ ] Step 2: Create form component with useForm + toTypedSchema
- [ ] Step 3: Add VeeField + Field wrappers for each input
- [ ] Step 4: Run type-check: npm run type-check
- [ ] Step 5: Fix type errors, re-run type-check
- [ ] Step 6: Create Storybook story with form interactions
- [ ] Step 7: Test validation errors appear correctly
- [ ] Step 8: Test successful submission flow
- [ ] Step 9: Run: npm run test:storybook
- [ ] Step 10: Only proceed when all tests pass
```

**Common validation issues:**
- Missing `FieldError` component (errors won't display)
- Forgot `toTypedSchema()` wrapper on Zod schema
- Using `@submit.prevent` instead of `@submit` (VeeValidate handles prevention)
- Using `field.value` to read values in scoped slots -- it's undefined for non-native inputs
- Schema field names don't match VeeField `name` props
- Missing `type="checkbox"` on VeeField for boolean fields (Switch/Checkbox)

---

## Technology Stack

- **VeeValidate 4**: Form state management and validation
- **Zod**: Schema-based validation with TypeScript inference
- **@vee-validate/zod**: Integration layer (`toTypedSchema`)
- **shadcn-vue field components**: `@/components/ui/field`

## Quick Reference

### Form Component Structure

```vue
<script setup lang="ts">
import { useForm, Field as VeeField } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import * as z from 'zod';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// 1. Define schema
const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  name: z.string().min(1, 'Name is required'),
});

// 2. Setup form
const { handleSubmit, isSubmitting } = useForm({
  validationSchema: toTypedSchema(schema),
});

// 3. Handle submission
const onSubmit = handleSubmit(async (values) => {
  // values is typed as { email: string; name: string }
  await saveData(values);
});
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <VeeField v-slot="{ componentField, errors }" name="email">
      <Field :data-invalid="!!errors.length">
        <FieldLabel>Email *</FieldLabel>
        <Input type="email" v-bind="componentField" :aria-invalid="!!errors.length" />
        <FieldError v-if="errors.length" :errors="errors" />
      </Field>
    </VeeField>

    <VeeField v-slot="{ componentField, errors }" name="name">
      <Field :data-invalid="!!errors.length">
        <FieldLabel>Name *</FieldLabel>
        <Input v-bind="componentField" :aria-invalid="!!errors.length" />
        <FieldError v-if="errors.length" :errors="errors" />
      </Field>
    </VeeField>

    <Button type="submit" :disabled="isSubmitting">
      {{ isSubmitting ? 'Saving...' : 'Save' }}
    </Button>
  </form>
</template>
```

### Import Pattern (Naming Conflict Resolution)

VeeValidate exports `Field` and shadcn-vue also has a `Field` component. Always alias VeeValidate's:

```typescript
import { useForm, Field as VeeField } from 'vee-validate';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
// Template uses: <VeeField> for validation, <Field> for UI wrapper
```

---

## VeeField Slot Props (Critical)

VeeField's scoped slot provides different props for different purposes:

| Slot prop | What it is | Use for |
|-----------|-----------|---------|
| `componentField` | `{ modelValue, 'onUpdate:modelValue' }` | Vue component `v-bind` (Input, Textarea, Select, etc.) |
| `value` | Raw field value (unwrapped ref) | Reading current value (checkboxes, switches, custom controls) |
| `handleChange` | `(newValue) => void` | Writing new value programmatically |
| `field` | `{ name, onBlur, onChange, onInput, value? }` | Native `<input>` only -- `value` is OPTIONAL |
| `errors` | `string[]` | Validation errors |

**IMPORTANT**: `field.value` is **undefined** when VeeField renders scoped slots (non-native inputs). Always use `componentField` for `v-bind` on Vue components, or the direct `value` slot prop for reading.

```vue
<!-- Vue components: use componentField -->
<VeeField v-slot="{ componentField, errors }" name="email">
  <Input v-bind="componentField" />
</VeeField>

<!-- Reading values (checkboxes, switches): use value -->
<VeeField v-slot="{ value: selectedItems, errors }" name="items">
  <Checkbox :model-value="selectedItems?.includes(item)" />
</VeeField>

<!-- Booleans (Switch, single Checkbox): use value + handleChange -->
<VeeField v-slot="{ value: isChecked, handleChange }" name="active" type="checkbox">
  <Switch :model-value="isChecked" @update:model-value="handleChange" />
</VeeField>
```

---

## Common Zod Schemas

### Required String
```typescript
z.string().min(1, 'This field is required')
```

### Email
```typescript
z.string().email('Please enter a valid email address')
```

### Number/Currency
```typescript
z.number()
  .min(0, 'Amount must be positive')
  .max(1000000000, 'Amount exceeds maximum')
```

### Select/Enum
```typescript
z.enum(['active', 'pending', 'closed'], {
  errorMap: () => ({ message: 'Please select a status' }),
})
```

### Optional Field
```typescript
z.string().optional()
// or
z.string().nullable()
```

### Boolean with Required True
```typescript
z.boolean().refine((val) => val === true, {
  message: 'You must accept the terms',
})
```

### Conditional Validation
```typescript
const schema = z.object({
  hasAddress: z.boolean(),
  address: z.string().optional(),
}).refine(
  (data) => !data.hasAddress || (data.address && data.address.length > 0),
  { message: 'Address is required when enabled', path: ['address'] }
);
```

---

## Form State

```typescript
const {
  handleSubmit,   // Wraps submission with validation
  errors,         // Validation errors by field
  values,         // Current form values
  isSubmitting,   // True during async submission
  meta,           // { valid, dirty, touched, pending }
  setValues,      // Pre-fill form
  setFieldValue,  // Set single field value programmatically
  resetForm,      // Clear form or set new values atomically
  setErrors,      // Set server-side errors
} = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: { email: '', name: '' },
});
```

---

## Pre-filling Forms (Edit Mode)

### Static Initial Data (Simple Forms)

```typescript
const props = defineProps<{ initialData?: FormData }>();

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: props.initialData,
});
```

### Modal Form Edit Pattern (Recommended: v-if Remount)

Use `v-if` on the modal form component to force a fresh mount each time the modal opens.

**Parent component:**
```vue
<!-- v-if forces remount so initialValues apply cleanly -->
<MyFormModal
  v-if="showModal"
  v-model:open="showModal"
  :edit-data="editingItem"
/>
```

**Form modal component:**
```typescript
const props = defineProps<{ open: boolean; editData?: ItemType | null }>();

// Evaluated once at setup since v-if remounts the component
const initialValues = props.editData
  ? { name: props.editData.name, email: props.editData.email }
  : { name: '', email: '' };

const { handleSubmit } = useForm({
  validationSchema: formSchema,
  initialValues,
});
```

**Why this works**: `v-if="showModal"` destroys the component when the modal closes and creates a fresh instance when it opens.

### Prop Watcher Pattern (Non-Modal)

```typescript
watch(() => props.initialData, (data) => {
  if (data) resetForm({ values: data });
}, { immediate: true });
```

---

## Handling Server Errors

```typescript
const { handleSubmit, setErrors } = useForm({...});

const onSubmit = handleSubmit(async (values) => {
  try {
    const response = await api.create(values);
    emit('success', response.data);
  } catch (err) {
    // Set field-specific error
    setErrors({ email: 'This email is already taken' });
    // Or set general error
    submitError.value = 'Failed to save. Please try again.';
  }
});
```

---

## Multi-Step Forms (Wizards)

```typescript
const currentStep = ref(0);
const steps = ['Personal Info', 'Contact', 'Review'];

// Separate schemas per step
const stepSchemas = [
  z.object({ firstName: z.string().min(1), lastName: z.string().min(1) }),
  z.object({ email: z.string().email(), phone: z.string().optional() }),
  z.object({}), // Review step -- no validation
];

// Use current step's schema
const { handleSubmit, values } = useForm({
  validationSchema: computed(() => toTypedSchema(stepSchemas[currentStep.value])),
});

const nextStep = handleSubmit(() => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++;
  }
});

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};
```

---

## Common Pitfalls

1. **Forgetting `toTypedSchema()`**: Always wrap Zod schema
   ```typescript
   // Wrong
   validationSchema: schema
   // Correct
   validationSchema: toTypedSchema(schema)
   ```

2. **Missing labels**: Every input needs a `FieldLabel` for accessibility

3. **Generic error messages**: Use specific, helpful messages
   ```typescript
   // Bad
   z.string().min(1, 'Error')
   // Good
   z.string().min(1, 'Please enter your name')
   ```

4. **Not disabling submit**: Always disable during submission
   ```vue
   <Button :disabled="isSubmitting">Submit</Button>
   ```

5. **Form population in modals**: Use `v-if` remount pattern (preferred) to force fresh mount. If you must keep the component alive, use `resetForm({ values: editData })` atomically -- never `resetForm()` then `setValues()` separately.

6. **Missing `type="checkbox"` on VeeField for booleans**: Switch and single Checkbox fields need `type="checkbox"` on VeeField so VeeValidate handles the value as boolean, not string.

7. **Using `:checked` instead of `:model-value` on Checkbox/Switch**: reka-ui primitives use `modelValue`/`update:modelValue`, NOT `checked`/`update:checked`.

---

## Related Skills

- **`vue3-patterns`** - Component structure and Composition API
- **`ui-component-library`** - shadcn-vue field components
- **`typescript-patterns`** - Type-safe form patterns
- **`storybook-testing`** - Testing form interactions in Storybook
