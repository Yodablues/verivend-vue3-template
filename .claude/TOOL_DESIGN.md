# Tool Design Guide for Agents

**Based on Anthropic's "Building Effective Agents" principles**

> "We actually spent more time optimizing our tools than the overall prompt" — Anthropic SWE-bench team

---

## Philosophy

Tools are the **interface between agents and the system**. Like a well-designed API, great tool interfaces:
- Make correct usage obvious
- Make mistakes difficult (poka-yoke)
- Provide clear feedback
- Use natural formats close to internet-style text

**Priority Order**:
1. Tool design and documentation (HIGHEST)
2. Agent prompt engineering (LOWER)

---

## Core Tool Design Principles

### 1. Poka-Yoke (Error Prevention)

Design tools to make mistakes structurally impossible or difficult.

#### Example: Path Handling

**BAD - Relative Paths**:
```typescript
// Agent can get confused about current directory
edit("../components/MyComponent.vue", ...)  // Where is this relative to?
```

**GOOD - Absolute Paths Required**:
```typescript
// Tool requires absolute paths - no ambiguity
edit("/Users/dev/my-project/src/components/MyComponent.vue", ...)
```

**Implementation**: Tools should:
- Reject relative paths with clear error messages
- Always work with absolute paths
- Provide current working directory context

#### Example: Destructive Operations

**BAD - No Confirmation**:
```typescript
delete("src/components/")  // Oops, deleted entire directory
```

**GOOD - Require Explicit Confirmation**:
```typescript
delete("src/components/", { confirm: true, recursive: true })  // Forces intentionality
```

---

### 2. Natural Text Formats

Keep formats **close to naturally-occurring internet text** to leverage model training.

#### Good Format Examples

**Markdown for Documentation**:
```markdown
# Component Name

## Props
- `title: string` - The component title
- `count: number` - Current count

## Usage
```vue
<MyComponent title="Hello" :count="5" />
```
```

**JSON for Structured Data**:
```json
{
  "name": "MyComponent",
  "props": ["title", "count"],
  "emits": ["update", "close"]
}
```

**Plain Text for Diffs**:
```diff
- const oldValue = 'foo';
+ const newValue = 'bar';
```

#### Bad Format Examples

**Excessive Escaping**:
```
component\:MyComponent\nprop\:title\=\\"string\\"  // Hard to parse, error-prone
```

**Custom Serialization**:
```
COMP:MyComponent|PROP:title:string|PROP:count:number  // Non-standard format
```

---

### 3. Sufficient Token Budget

Give agents **enough tokens to think** before committing to actions.

#### Example: Code Generation

**BAD - Immediate Output**:
```typescript
// Agent must generate code on-the-fly with no planning space
generateComponent({
  name: "MyComponent",
  output: "immediate"  // No thinking space
})
```

**GOOD - Thinking Space**:
```typescript
// Agent plans structure first, then generates
generateComponent({
  name: "MyComponent",
  plan: {
    props: ["title", "count"],
    structure: "form with validation",
    dependencies: ["VeeValidate", "Zod"]
  },
  // Then generate code based on plan
  execute: true
})
```

**Implementation**: Tools should:
- Allow planning/reasoning before execution
- Support multi-step workflows
- Provide preview/dry-run modes

---

### 4. Clear Documentation

Write tool documentation **as if for a junior developer**.

#### Documentation Template

```markdown
## Tool: EditFile

**Purpose**: Make precise string replacements in existing files.

**When to Use**:
- Modifying existing code
- Fixing type errors
- Updating component logic

**When NOT to Use**:
- Creating new files (use WriteFile)
- Large rewrites (use WriteFile to replace entire file)
- Renaming variables across files (use replace_all parameter)

**Parameters**:
- `file_path` (required): Absolute path to file
- `old_string` (required): Exact string to replace (must be unique)
- `new_string` (required): Replacement string
- `replace_all` (optional): Replace all occurrences (default: false)

**Examples**:

Good Usage:
```typescript
editFile({
  file_path: "/absolute/path/to/Component.vue",
  old_string: "const count = ref(0);",
  new_string: "const count = ref(0);\nconst enabled = ref(true);"
})
```

Common Mistakes:
```typescript
// DON'T: Use relative paths
editFile("./Component.vue", ...)

// DON'T: Use non-unique strings
editFile({
  old_string: "const count",  // May match multiple lines!
  ...
})

// DON'T: Include line numbers from file reads
editFile({
  old_string: "  42→  const count = ref(0);",  // Line number prefix will fail!
  ...
})
```

**Verification**:
After editing:
1. Run type-check: `npm run type-check`
2. Run linter: `npm run lint`
3. Verify file changes look correct
```

---

## Tool-Specific Guidelines

### Read Tool

**Purpose**: Read file contents for understanding context.

**Best Practices**:
- Read full files when possible (don't rely on snippets)
- Check for file truncation (line count warnings)
- Preserve context (read surrounding code, not just target)

**Poka-Yoke**:
```typescript
// GOOD: Specify file path explicitly
read("/Users/dev/my-project/src/components/MyComponent.vue")

// BAD: Assume context
read("MyComponent.vue")  // Which MyComponent? Where?
```

**Common Pitfalls**:
- Not checking for file existence before reading
- Assuming file hasn't changed since last read
- Reading partial files and missing important context

---

### Write Tool

**Purpose**: Create new files or completely replace existing ones.

**Best Practices**:
- Use for new file creation
- Use for complete file rewrites (>50% changes)
- Always format content correctly (proper indentation)
- Include file header comments when appropriate

**Poka-Yoke**:
```typescript
// GOOD: Absolute path, formatted content
write({
  file_path: "/absolute/path/to/NewComponent.vue",
  content: `<script setup lang="ts">
import { ref } from 'vue';
// ... properly formatted code
</script>`
})

// BAD: Minified/unformatted content
write({
  content: "<script>const x=1;</script>"  // Hard to read/maintain
})
```

**Verification Steps**:
1. Check file was created/updated
2. Run `npm run type-check`
3. Run `npm run lint:fix` to auto-format
4. Verify file contents look correct

---

### Edit Tool

**Purpose**: Make precise, surgical changes to existing files.

**Best Practices**:
- Use exact string matching (preserve indentation exactly)
- Make smallest possible changes
- Use `replace_all` for renaming variables
- Always verify edit succeeded

**Poka-Yoke**:
```typescript
// GOOD: Exact string match including indentation
edit({
  file_path: "/absolute/path/to/file.ts",
  old_string: "  const count = ref(0);",  // Exact indentation
  new_string: "  const count = ref(0);\n  const enabled = ref(true);"
})

// BAD: Non-unique string
edit({
  old_string: "const count",  // May match multiple lines!
  ...
})

// BAD: Include line number prefix
edit({
  old_string: "  42→  const count = ref(0);",  // Line numbers from Read tool!
  ...
})
```

**CRITICAL**: Read tool output includes line numbers like `42→`. **NEVER include these in old_string**.

**Error Handling**:
- If edit fails, old_string wasn't unique
- Provide more context around the target string
- Or use `replace_all: true` if intentionally replacing all occurrences

---

### Grep Tool

**Purpose**: Search codebase for patterns.

**Best Practices**:
- Use regex for flexible matching
- Filter by file type with `-t` or `glob` parameters
- Use context flags (`-A`, `-B`, `-C`) to see surrounding code
- Check `head_limit` to avoid truncation

**Poka-Yoke**:
```typescript
// GOOD: Specific pattern with file type filter
grep({
  pattern: "defineProps<.*>",
  type: "ts",
  output_mode: "content",
  "-n": true  // Include line numbers
})

// BAD: Overly broad search
grep({
  pattern: "const",  // Will match everything!
  ...
})
```

**Performance Tips**:
- Use `type` parameter for common file types (faster than glob)
- Use `files_with_matches` output mode for quick scanning
- Use `head_limit` to cap results

---

### Glob Tool

**Purpose**: Find files by name patterns.

**Best Practices**:
- Use specific patterns to narrow results
- Leverage `**` for recursive search
- Results sorted by modification time (recent first)

**Poka-Yoke**:
```typescript
// GOOD: Specific pattern
glob("src/components/**/*.vue")

// BAD: Too broad
glob("**/*.ts")  // Returns thousands of files
```

**Common Patterns**:
- Components: `src/components/**/*.vue`
- Tests: `**/__tests__/**/*.spec.ts`
- Stories: `**/__stories__/**/*.stories.ts`
- Types: `src/types/**/*.ts`

---

### Bash Tool

**Purpose**: Execute terminal commands (git, npm, build tools).

**Best Practices**:
- Use for terminal operations (git, npm, docker)
- Chain dependent commands with `&&`
- Always quote paths with spaces
- Use absolute paths when possible

**Poka-Yoke**:
```typescript
// GOOD: Absolute paths, proper quoting
bash({
  command: 'npm run type-check && npm run lint',
  description: "Type check and lint code"
})

// BAD: Relative path assumptions
bash({
  command: 'cd ../other-dir && npm test',  // Assumes starting directory
  ...
})

// BAD: Unquoted paths with spaces
bash({
  command: 'cd /Users/dev/My Documents',  // Will fail!
  ...
})

// GOOD: Quoted paths
bash({
  command: 'cd "/Users/dev/My Documents"',  // Works correctly
  ...
})
```

**DON'T Use Bash For**:
- File reading (use Read tool)
- File searching (use Grep/Glob tools)
- File editing (use Edit/Write tools)
- Communication (output text directly, don't echo)

**Verification Steps**:
1. Check command exit code
2. Review stdout/stderr output
3. Verify expected side effects occurred

---

## Tool Testing Methodology

### Before Releasing New Tools

1. **Unit Test Common Scenarios**:
   - Happy path (expected usage)
   - Edge cases (empty inputs, special characters)
   - Error cases (file not found, permission denied)

2. **Test with Real Agents**:
   - Have agents use tool in realistic workflows
   - Document mistakes agents make
   - Refine tool interface to prevent mistakes

3. **Iterate on Documentation**:
   - Add examples of mistakes to docs
   - Clarify ambiguous parameters
   - Add more usage examples

4. **Measure Success Rates**:
   - Track tool call success vs failure
   - Identify patterns in failures
   - Optimize tool interface to improve success rate

### Example: Edit Tool Testing Log

**Initial Design**:
```typescript
edit(file_path, old_string, new_string)
```

**Mistake Found**: Agents sometimes included line numbers from Read output.

**Iteration 1**: Add warning in docs about line numbers.

**Mistake Still Occurring**: Agents still made mistake despite docs.

**Iteration 2**: Tool now strips line number prefixes automatically.

**Result**: Success rate improved from 85% to 98%.

---

## Tool Design Checklist

Before releasing a new tool or updating an existing one:

- [ ] **Poka-yoke**: Is it structurally difficult to make mistakes?
  - [ ] Absolute paths required?
  - [ ] Destructive operations require confirmation?
  - [ ] Ambiguous parameters eliminated?

- [ ] **Natural format**: Is the interface close to internet-style text?
  - [ ] Markdown/JSON for structured data?
  - [ ] No excessive escaping?
  - [ ] No custom serialization formats?

- [ ] **Token budget**: Does agent have space to think?
  - [ ] Planning space before execution?
  - [ ] Preview/dry-run mode available?
  - [ ] Multi-step workflow support?

- [ ] **Documentation**: Is it clear to a junior developer?
  - [ ] Purpose stated clearly?
  - [ ] When to use / not use documented?
  - [ ] Examples provided?
  - [ ] Common mistakes documented?

- [ ] **Testing**: Has it been tested with real agents?
  - [ ] Common scenarios tested?
  - [ ] Edge cases covered?
  - [ ] Mistakes documented and prevented?

- [ ] **Verification**: Are verification steps documented?
  - [ ] How to check if tool succeeded?
  - [ ] What to do if tool failed?
  - [ ] Quality gates (type-check, lint)?

---

## Measuring Tool Quality

### Quantitative Metrics

- **Success Rate**: % of tool calls that complete successfully
- **Retry Rate**: % of tool calls that require retries
- **Error Rate**: % of tool calls that fail

**Target**: >95% success rate, <5% retry rate, <2% error rate

### Qualitative Metrics

- **Agent Confusion**: How often do agents misuse the tool?
- **Documentation Clarity**: Do examples cover real-world scenarios?
- **Error Messages**: Are errors actionable and clear?

**Target**: Agents rarely make mistakes even on first use

---

## Tool Evolution Process

1. **Release** tool with best-guess design
2. **Monitor** agent usage in real workflows
3. **Document** mistakes and edge cases
4. **Iterate** on interface to prevent common mistakes
5. **Measure** improvement in success rates
6. **Repeat** until success rate >95%

**Key Insight**: Tools are never "done" - continuous iteration based on real-world usage is essential.

---

## Integration with Agent Prompts

### Agent Prompt Structure

Each agent should document tool usage:

```markdown
## Tool Usage Patterns

### Read Tool
- **When**: Understanding existing code before modifications
- **How**: Read full files, check for truncation warnings
- **Verify**: File exists and content is complete

### Edit Tool
- **When**: Making surgical changes to existing code
- **How**: Use exact string matching, preserve indentation
- **Verify**: Run type-check immediately after edit

### Bash Tool
- **When**: Running tests, type-checking, linting
- **How**: Chain commands with &&, use absolute paths
- **Verify**: Check exit code and output
```

This ensures agents know:
- **Which tool** to use for each task
- **How to use** the tool correctly
- **How to verify** the tool succeeded

---

## Common Anti-Patterns

### Anti-Pattern 1: Over-Complicated Interfaces

**Bad**:
```typescript
complexTool({
  mode: "edit",
  target: { type: "file", path: "...", selector: "line:42" },
  operation: { type: "replace", pattern: "...", flags: ["g", "i"] },
  validation: { pre: [...], post: [...] }
})
```

**Good**:
```typescript
edit(file_path, old_string, new_string)  // Simple, clear, hard to misuse
```

### Anti-Pattern 2: Insufficient Documentation

**Bad**:
```markdown
## EditFile
Edits a file.
```

**Good**:
```markdown
## EditFile

Makes precise string replacements in existing files.

**When to use**: Modifying existing code
**When NOT to use**: Creating new files

**Parameters**:
- `file_path`: Absolute path (required)
- `old_string`: Exact string to replace (must be unique)
- `new_string`: Replacement text

**Examples**: [3 examples with comments]

**Common Mistakes**: [5 mistakes with solutions]
```

### Anti-Pattern 3: No Error Prevention

**Bad**:
```typescript
// Agent can easily make mistakes
edit("relative/path.ts", "ambiguous string", "new value")
```

**Good**:
```typescript
// Tool enforces correct usage
edit({
  file_path: "/absolute/path/file.ts",  // Absolute required
  old_string: "unique_identifier",      // Must be unique
  new_string: "new_value"
})
// + Tool validates parameters before executing
```

---

## Success Stories

### Case Study: Storybook Test Agent

**Challenge**: Agents were writing tests that referenced elements incorrectly (using `canvas.findByText()` for toast notifications rendered in `document.body`).

**Solution**:
1. Documented the mistake in agent prompt
2. Created a toast-testing helper function
3. Added poka-yoke: Tool refuses to query toasts with `canvas`

**Result**: Toast testing errors dropped from 30% to <1%.

### Case Study: MSW Handler Parameterization

**Challenge**: Agents were using hardcoded UUIDs in handler routes instead of parameterized patterns, causing override failures.

**Solution**:
1. Documented pattern mismatch issue
2. Added handler validation helper
3. Created reusable handler functions in central files

**Result**: Handler override failures dropped from 40% to <5%.

---

## Next Steps

1. **Apply to all agents**: Each agent should document tool usage patterns
2. **Monitor usage**: Track tool success rates and common mistakes
3. **Iterate**: Continuously refine tools based on real-world data
4. **Share learnings**: Document new patterns and anti-patterns

**Remember**: Tool design is MORE important than prompt engineering. Invest accordingly.
