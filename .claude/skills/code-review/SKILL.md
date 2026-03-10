---
name: code-review
description: "Reviews code changes for quality, security, conventions, and maintainability. Detects changes automatically (unstaged -> staged -> unpushed commits) and provides structured review. Supports focus arguments: security, types, styling, api, testing, errors, all."
disable-model-invocation: true
context: fork
---

# Code Review

Reviews code changes against project conventions, security best practices, and code quality standards. Orchestrates change detection and structured analysis.

## Step 1: Parse Focus Arguments

The user may invoke this skill with optional focus arguments:

```
/code-review              -> all (default)
/code-review security     -> security focus only
/code-review types styling -> multiple focus areas
```

**Valid focus arguments**: `security`, `types`, `styling`, `api`, `testing`, `errors`, `all`

Parse any arguments provided after `/code-review`. If none provided, default to `all`.

| Argument | What to Emphasize |
|----------|-------------------|
| `security` | XSS, injection, exposed secrets, auth checks |
| `types` | TypeScript strict mode, `any` usage, proper typing |
| `styling` | Brand colors, semantic tokens, Tailwind conventions |
| `api` | API composable patterns, error handling |
| `testing` | Storybook coverage, semantic queries, await on userEvent |
| `errors` | Silent failures, empty catch blocks, proper error reporting |
| `all` | All of the above (default) |

## Step 2: Detect Changes

Run the following priority chain to find what to review. Stop at the first one that returns results:

```bash
# Priority 1: Unstaged changes (working directory)
UNSTAGED=$(git diff --name-only)

# Priority 2: Staged changes
STAGED=$(git diff --staged --name-only)

# Priority 3: Unpushed commits vs main
UNPUSHED=$(git diff --name-only main...HEAD 2>/dev/null)
```

**If no changes found at any level**: Report "No changes detected to review. Stage changes with `git add` or commit them first." and stop.

Also get the actual diff for the detected changes:

```bash
# For unstaged: git diff
# For staged: git diff --staged
# For unpushed: git diff main...HEAD
```

## Step 3: Categorize Changed Files

Group detected files by type:

| Category | Pattern | Review Focus |
|----------|---------|--------------|
| Component | `src/components/**/*.vue`, `src/views/**/*.vue` | Vue 3 patterns, accessibility |
| API | `src/api/use*.ts` | API conventions, error handling |
| Store | `src/stores/*.ts` | Pinia patterns |
| Story | `**/__stories__/*.stories.ts` | Storybook patterns |
| Test | `**/__tests__/*.spec.ts` | Test quality |
| Type | `src/types/*.ts` | TypeScript patterns |
| Router | `src/router/**` | Route configuration |
| Config | `*.config.*`, `*.json` | Configuration correctness |
| Other | Everything else | General quality |

Report the categorized file list to the user before performing the review.

## Step 4: Perform Code Review

Review the diff against these quality dimensions (filtered by focus arguments from Step 1):

### Security
- XSS vulnerabilities (v-html, innerHTML)
- Exposed secrets or API keys
- Auth checks on protected routes
- Input sanitization

### TypeScript
- No `any` types (use `unknown` or proper types)
- Proper interface/type definitions
- Generic types where appropriate
- Strict null checks

### Styling
- Consistent use of design tokens
- Semantic color variables for theme support
- Tailwind utility conventions

### API
- Proper error handling in API calls
- Loading state management
- Type-safe API responses

### Testing
- Storybook interaction tests for UI components
- Semantic queries (getByRole, getByText)
- Proper async handling (await on userEvent)

### Error Handling
- No silent failures (empty catch blocks)
- Proper error reporting
- User-facing error messages

## Step 5: Report Results

Structure the review output as:

1. **Summary** - One-line overview
2. **What Is Done Well** - Positive patterns found
3. **Findings** - Issues grouped by severity (Critical / Warning / Info) with confidence scores (0-100)
4. **Suggested Next Steps** - Actionable items

Only report findings above confidence threshold of 80.

If no issues found above threshold: "Code review passed -- no findings above confidence threshold (80)."

## No-Changes Quick Exit

If Step 2 finds no changes at any priority level, output:

```
No changes detected to review.

To review specific changes:
- Make edits and run `/code-review` (reviews unstaged changes)
- Stage changes with `git add` and run `/code-review` (reviews staged changes)
- Commit changes and run `/code-review` (reviews unpushed commits vs main)
```

## Usage

Invoke with: `/code-review [focus...]`

Examples:
- `/code-review` -- full review of all detected changes
- `/code-review security` -- security-focused review
- `/code-review types styling` -- TypeScript and styling review
- `/code-review errors` -- error handling review
