# Skills Directory

Skills are knowledge packages that agents load for specialized guidance. Each skill contains a `SKILL.md` file with patterns, examples, and best practices.

## Core
| Skill | Description |
|-------|-------------|
| `vue3-patterns` | Vue 3 Composition API patterns with TypeScript |
| `typescript-patterns` | TypeScript conventions for Vue 3 projects |
| `pinia-stores` | Pinia store patterns with Composition API |
| `form-validation` | VeeValidate + Zod form patterns |

## UI/Design
| Skill | Description |
|-------|-------------|
| `ui-component-library` | shadcn-vue component usage patterns |
| `design-system` | Brand tokens, typography, component mappings |

## Data
| Skill | Description |
|-------|-------------|
| `ag-grid-patterns` | AG Grid setup, columns, renderers, testing |
| `ag-chart-patterns` | AG Charts setup and configuration |
| `responsive-grid-view` | Responsive grid + mobile card layouts |

## Testing
| Skill | Description |
|-------|-------------|
| `testing-philosophy` | Storybook PRIMARY, Vitest SECONDARY strategy |
| `storybook-testing` | Storybook interaction test patterns |
| `vitest-testing` | Vitest unit test patterns |

## Workflow
| Skill | Description |
|-------|-------------|
| `commit-conventions` | Conventional commit format |
| `code-review` | Code review orchestration |
| `pr-workflow` | PR creation workflow |

## Usage

Agents auto-load relevant skills based on context. To manually load a skill:
```
/skill <name>
```

Skills are loaded by reading the SKILL.md file in the skill's directory.
