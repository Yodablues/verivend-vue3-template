---
name: commit-conventions
description: Generates standardized commit messages following conventional commit format. Use when creating commits, reviewing staged changes, or when user asks for commit message help.
disable-model-invocation: true
context: fork
---

# Commit Conventions

Generate commit messages that follow team conventions using the conventional commit format.

## Format

```
<type>(<scope>): <subject>

[optional body]

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

## Types

| Type | When to Use |
|------|-------------|
| `feat` | New feature or functionality |
| `fix` | Bug fix |
| `refactor` | Code restructuring without behavior change |
| `chore` | Maintenance, dependencies, config, tooling |
| `docs` | Documentation only |
| `test` | Adding or updating tests |
| `style` | Formatting, whitespace (no code change) |
| `perf` | Performance improvements |

## Scopes (Common)

| Scope | Area |
|-------|------|
| `grid` | AG Grid components, ResponsiveGridView |
| `form` | Forms, validation, VeeValidate |
| `api` | API composables |
| `store` | Pinia stores |
| `auth` | Authentication, login, tokens |
| `ui` | UI components, design system |
| `storybook` | Storybook stories, testing |
| `router` | Routing, navigation |
| `config` | Configuration, build, tooling |

## Examples

**Feature:**
```
feat(auth): add multi-factor authentication flow

Allows users to enable MFA via authenticator app.
Includes QR code setup and verification step.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

**Bug fix:**
```
fix(grid): resolve skeleton loader flickering on refresh

The grid was showing skeleton state briefly even when data
was cached. Added check for existing rowData before showing loader.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

**Refactor:**
```
refactor(store): consolidate user and auth stores into single module

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

**Chore:**
```
chore(config): update vite and typescript dependencies

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

## Rules

1. **Subject line**: Imperative mood, lowercase, no period, max 72 chars
2. **Body**: Explain *why*, not *what* (the diff shows what)
3. **Co-author**: Always include Claude co-author line
4. **Scope**: Use lowercase, match existing scopes when possible

## Commit Message Checklist

- [ ] Type prefix matches change (`feat`/`fix`/`refactor`/`chore`/`test`/`docs`)
- [ ] Scope is concise and relevant (see table above)
- [ ] Subject line: imperative mood, lowercase, no period, max 72 chars
- [ ] Body explains *why*, not *what* (the diff shows what)
- [ ] Co-Authored-By line included

## Quick Reference

```bash
# Check staged changes
git diff --staged

# Recent commits for style reference
git log --oneline -10
```
