---
name: pr-workflow
description: "Creates pull requests with standardized templates and automated pre-checks. Use when creating pull requests or preparing code for review."
disable-model-invocation: true
context: fork
---

# PR Workflow

Creates pull requests following project conventions with standardized templates and quality checks.

## Step 1: Verify Branch State

```bash
# Check current branch and status
git status
git log --oneline main..HEAD

# See what files changed (this is the ONLY source of truth for the PR body)
git diff main...HEAD --stat

# Full diff for understanding changes
git diff main...HEAD
```

Review the commits and changed files to understand the full scope of what will be in this PR.

**CRITICAL -- HALLUCINATION PREVENTION**: The PR description must be derived **exclusively** from `git log` and `git diff` output above. The #1 failure mode is generating a PR body that describes changes from a different branch or previous conversation. To prevent this:
- **ONLY** reference files that appear in `git diff --stat` output
- **ONLY** reference commits that appear in `git log` output
- **NEVER** use conversation history, memory, or prior context for the PR body
- If the diff shows 6 files changed, the PR body should only mention those 6 files

## Step 2: Determine Base Branch

**Standard workflow**: Base is `main`

**Stacked PR workflow** (if using git machete):
```bash
git machete show up 2>/dev/null || echo "main"
```

## Step 3: Run Quality Checks

Run all checks before creating the PR:

```bash
# 1. Lint check
npm run lint

# 2. Type check
npm run type-check

# 3. Unit tests
npm run test:unit

# 4. Storybook tests (if applicable)
npm run test:storybook
```

All checks should pass before proceeding.

## Step 4: Compose PR Title

**Format**: `type(scope): description`

### Types

| Type | Description |
|------|-------------|
| `feat` | New feature or functionality |
| `fix` | Bug fix |
| `refactor` | Code change without behavior change |
| `docs` | Documentation only |
| `test` | Adding/updating tests |
| `chore` | Maintenance, dependencies, config |
| `style` | Formatting, whitespace (no code change) |
| `perf` | Performance improvements |

### Common Scopes

| Scope | Area |
|-------|------|
| `auth` | Authentication, login, tokens |
| `grid` | AG Grid components, ResponsiveGridView |
| `form` | Forms, validation, VeeValidate |
| `api` | API composables |
| `store` | Pinia stores |
| `ui` | UI components, design system |
| `storybook` | Storybook stories, testing |
| `router` | Routing, navigation |

### Title Guidelines

- Imperative mood ("add", not "added" or "adds")
- Lowercase after type prefix
- Max 72 characters total

### Examples

- `feat(auth): add multi-factor authentication flow`
- `fix(grid): resolve column resize flicker on Safari`
- `refactor(store): migrate user store to composition API`
- `chore(deps): update AG Grid to v32.3`

## Step 5: Compose PR Body and Create PR

### 5a: Gather the ONLY source of truth

Run these commands and use their output as the **exclusive source** for the PR body. Do NOT use conversation history, memory, or prior context.

```bash
# Get base branch
BASE=$(git machete show up 2>/dev/null || echo "main")

# ONLY source of truth -- save these outputs
git log --oneline "$BASE"..HEAD
git diff "$BASE"...HEAD --stat
git diff "$BASE"...HEAD   # Read the actual diff for context
```

### 5b: Build summary bullets from git output ONLY

For each summary bullet you write, you MUST be able to point to a specific file in `git diff --stat` output above. Use this process:

1. Read the commit messages from `git log` output -- these are the primary source for summary bullets
2. Read the `--stat` file list -- every file or component you mention must appear here
3. Write summary bullets that describe the changes visible in the diff

**HARD RULES -- violation means the PR body is wrong:**
- NEVER mention a file, component, or module that is not in `git diff --stat` output
- NEVER use information from conversation history or previous tasks
- If you cannot map a bullet to a specific file in the diff, DELETE the bullet
- When in doubt, use the commit message verbatim rather than rephrasing

### 5c: Cross-check before creating PR

Before running `gh pr create`, perform this verification:

1. List every file from `git diff --stat` output
2. For each summary bullet, identify which file(s) it references
3. **DELETE any bullet that references a file not in the diff**
4. Confirm the summary accurately reflects the diff -- not more, not less

### Create PR

```bash
gh pr create --title "type(scope): description" --body "$(cat <<'EOF'
## Summary

- First key change or motivation
- Second key change
- Third key change (if needed)

## Test plan

- [ ] Storybook interaction tests pass
- [ ] Unit tests pass (`npm run test:unit`)
- [ ] Type check passes (`npm run type-check`)
- [ ] Lint passes (`npm run lint`)
- [ ] Manual testing completed
- [ ] Screenshots added (if UI changes)

Generated with [Claude Code](https://claude.ai/code)
EOF
)"
```

### Larger PRs

For PRs with many changes, add expandable detail sections:

```markdown
## Summary

- High-level motivation and outcome

## Changes

- Detailed list of changes made

## Test plan

- [ ] Storybook interaction tests pass
- [ ] Unit tests pass
- [ ] Type check passes
- [ ] Lint passes
- [ ] Manual testing completed
- [ ] Screenshots added (if UI changes)

Generated with [Claude Code](https://claude.ai/code)
```

## Stacked PR Notes

When creating stacked PRs with git machete:

1. Add a stacking note in the PR body:
   ```
   > **Stacked PR**: This PR depends on #<parent-pr-number>
   ```
2. Set the correct base branch (parent in stack, not main)
3. After parent merges, rebase and update base to `main`:
   ```bash
   git machete traverse --fetch
   gh pr edit --base main
   ```

## Workflow Checklist

Copy and track progress:
- [ ] Verify branch state and determine base branch
- [ ] Run pre-checks: `npm run lint`, `npm run type-check`, `npm run test:unit`
- [ ] Compose PR title: `type(scope): description`
- [ ] Create PR with summary and test plan

## Usage

Invoke with: `/pr-workflow`
