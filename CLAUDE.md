# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## MANDATORY: Agent Delegation Rules -- READ FIRST

The main (general-purpose) agent must **delegate file creation** to specialized agents. **DO NOT create these files directly:**

| File Pattern | Required Agent | Task Command |
|-------------|---------------|--------------|
| `src/components/**/*.vue` | **component-builder** | `Task(subagent_type="component-builder")` |
| `src/stores/*.ts` | **component-builder** | `Task(subagent_type="component-builder")` |
| `*.stories.ts` / `*.stories.tsx` | **test-builder** | `Task(subagent_type="test-builder")` |
| `*.spec.ts` / `*.test.ts` | **test-builder** | `Task(subagent_type="test-builder")` |

**Main agent SHOULD do directly**: Small edits to existing files, config changes, running commands, coordination, routing/imports wiring.

PreToolUse hooks enforce these rules and will remind you if you forget.

---

## Available Specialized Agents

| Agent | When to Use | Auto-Loaded Skills |
|-------|-------------|-------------------|
| **`component-builder`** | Creating Vue 3 components, Pinia stores, forms, grids | vue3-patterns, ui-component-library + conditional (pinia-stores, form-validation, ag-grid-patterns) |
| **`test-builder`** | Creating tests - Storybook (PRIMARY) or Vitest (SECONDARY) | testing-philosophy + conditional |
| **`type-checker`** | Fixing TypeScript type errors, improving type safety | typescript-patterns |
| **`code-reviewer`** | Code quality, security, and maintainability review | conditional based on file types |

**When in doubt, use an agent.** They contain comprehensive best practices and enforce project conventions.

## Available Skills (15 total)

Skills are knowledge packages in `.claude/skills/`. Agents auto-load relevant skills. To manually load: `/skill <name>`

**Core**: `vue3-patterns`, `typescript-patterns`, `pinia-stores`, `form-validation`
**UI/Design**: `ui-component-library`, `design-system`
**Data**: `ag-grid-patterns`, `ag-chart-patterns`, `responsive-grid-view`
**Testing**: `testing-philosophy`, `storybook-testing`, `vitest-testing`
**Workflow**: `pr-workflow`, `commit-conventions`, `code-review`

## Agent Routing Patterns

### Quick Decision Tree

```
Is it a NEW feature?
├─ Yes → Does it need UI + tests?
│        ├─ Yes → component-builder → test-builder → code-reviewer
│        ├─ Store only? → component-builder (detects store scope)
│        └─ Component only? → component-builder (detects type)
│
├─ Testing needed?
│   ├─ Component UI → test-builder (uses Storybook - PRIMARY)
│   ├─ Complex logic → test-builder (uses Vitest - SECONDARY)
│   └─ Coverage analysis → test-builder (coverage mode)
│
├─ Quality check?
│   ├─ Code review → code-reviewer
│   └─ Type errors → type-checker
```

## Tech Stack

- **Framework**: Vue 3 (Composition API) + TypeScript + Vite
- **UI**: Tailwind CSS 4 + shadcn-vue (CLI-based, no npm package) + reka-ui
- **State**: Pinia with persistedstate plugin
- **Routing**: Vue Router 4
- **Data/Charts**: AG Grid Community + AG Charts (optional)
- **Forms**: VeeValidate + Zod schemas
- **Testing**: Vitest + Playwright + MSW for API mocking
- **Storybook**: Storybook 9 for component development and testing

## Common Commands

### Development

```bash
nvm i && nvm use && npm i  # Initial setup (requires NVM)
npm run dev                 # Dev server with hot reload
npm run storybook          # Component development (port 6006)
```

### Building & Type Checking

```bash
npm run build              # Production build
npm run build:dev          # Dev environment build
npm run type-check         # TypeScript validation
```

### Testing

```bash
npm run storybook          # Storybook with interaction tests (PRIMARY)
npm run test:storybook     # Run Storybook interaction tests in CI
npm run test:unit          # Vitest unit tests
npm run test:coverage      # Generate coverage report
npm run test:e2e           # Playwright e2e (requires build first)
```

### Linting

```bash
npm run lint               # Run eslint + stylelint
npm run lint:fix           # Auto-fix lint issues
```

### Adding shadcn-vue Components

```bash
npx shadcn-vue add         # Interactive CLI to add components
npm run lint:fix           # Fix formatting after adding
```

## Architecture Overview

### Project Structure

- `src/components/ui/`: shadcn-vue components (CLI-managed)
- `src/components/`: Application-specific components
- `src/views/`: Page-level views (route components)
- `src/stores/`: Pinia stores
- `src/composables/`: Vue composables
- `src/lib/`: Utilities (cn, etc.)
- `src/types/`: Shared TypeScript types
- `src/styles/`: Global styles (Tailwind v4 theme)
- `src/router/`: Vue Router config
- `src/tests/`: Test utilities and setup

### Utilities

- `src/lib/utils.ts`: Use `cn()` for className merging (clsx + tailwind-merge)
- Path alias: `@/` maps to `src/`

### Environment Variables

Access via `import.meta.env.VITE_*`:

- `VITE_API_BASE_URL`: Backend API base URL
- `VITE_ENVIRONMENT_NAME`: Environment identifier

## Development Patterns

### Testing Strategy

**IMPORTANT**: Storybook interaction tests are the PRIMARY testing method.

**Use the `test-builder` agent for all testing tasks:**
- **Storybook tests (PRIMARY)** - Creates stories with `play` functions
- **Vitest tests (SECONDARY)** - For complex logic not testable in Storybook

### Component Development

**Use the `component-builder` agent for all component tasks.**

## Code Style

### Vue 3 Composition API

- Use `<script setup>` with TypeScript
- Props/emits: `defineProps<{ ... }>()` and `defineEmits<(e: 'event') => void>()`
- NO Options API

### TypeScript

- Strict mode enabled
- NO `any` - use proper types or `unknown`
- Path alias: `@/` maps to `src/`

### Linting

- ESLint config: `eslint.config.ts` (flat config)
- Rules: `vue/multi-word-component-names: off`, `no-console: error` (allow console.error)
- Block order: `<script>`, `<template>`, `<style>` enforced

### Naming Conventions

- Components: `PascalCase.vue`
- Composables: `useCamelCase.ts` (must start with `use`)
- Stores: `camelCaseStore.ts`
- Types: `PascalCase` (in `src/types/`)

## Common Pitfalls

1. **shadcn-vue is CLI-based** - no npm package, must use `npx shadcn-vue add`
2. **Path imports** - use `@/` not relative paths for `src/` imports
3. **Environment vars** - prefix with `VITE_` and define in `env.d.ts`
4. **MANDATORY: Delegate to agents** - The main agent must NEVER directly create components, stores, tests, or stories. Use `component-builder` or `test-builder` via the Task tool.
5. **NEVER write Storybook stories directly** - Always delegate to `test-builder` agent.

## Notes for AI Assistants

### Post-Edit Diagnostics Workflow

1. **Auto-fix**: `npx eslint --fix "path/to/file"` and `npx stylelint --fix "path/to/file"`
2. **TypeScript errors**: Fix manually, then re-check
3. **Fallback**: `npx vue-tsc --noEmit 2>&1 | grep "path/to/file" | head -20`

### Quality Gates (Before PR)

- **Lint**: `npm run lint` must pass
- **Type check**: `npm run type-check` must pass
- **Tests**: `npm run test:unit` and `npm run test:storybook` must pass
- **Code review**: Use `code-reviewer` agent before creating PR
