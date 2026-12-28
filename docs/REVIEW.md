# Independent Review Workflow

Status: v1 · Related: [WORKFLOW.md](WORKFLOW.md) step 6, [SECURITY_AND_PERMISSIONS.md](SECURITY_AND_PERMISSIONS.md)

## Principle

The reviewer is **not the implementer**. It runs in a separate OpenCode session with fresh context and receives only two inputs:

1. The task's **acceptance criteria** (from the task file, sections 3–5).
2. The **actual diff** (via read-only git commands it runs itself).

It never sees the implementer's plan narrative, reasoning, or chat history — this prevents sycophancy and shared-context bias. The reviewer **re-runs verification independently** rather than trusting the implementer's pasted output.

## How to run a review

**Option A — reviewer subagent (preferred, config-validated):**
A `reviewer` subagent is defined in `opencode.json` with edit permissions denied and read-only git bash allowed. From the main session, ask the reviewer subagent to review task `T-XXX`. It has its own context window.

**Option B — separate session (always works):**
Open a new OpenCode session in this repo and paste the review prompt below.

**Review prompt template:**

```
You are the independent reviewer for task T-XXX in this repository.
You did NOT implement this change. Review only evidence:

1. Read tasks/T-XXX-*.md sections 3-5 (acceptance criteria, constraints, test plan).
2. Run `git status --short` and `git diff HEAD` to inspect the ACTUAL diff.
   Review only the diff and the files it touches — not the implementer's reasoning.
3. Run `npm run verify -- --task T-XXX --actor reviewer` yourself. Trust only your own run.
4. Report findings using the checklist in docs/REVIEW.md.
   Verdict: PASS (zero blockers/majors) or CHANGES REQUIRED.
```

## Review checklist

**Correctness & AC coverage**
- [ ] Every acceptance criterion is demonstrably met by the diff.
- [ ] Logic is correct for the obvious cases *and* boundary/edge cases (empty, null-ish, max-size, unicode, off-by-one).
- [ ] No scope creep: changed files match the task's declared files.

**Security & data handling**
- [ ] External input is validated (type, format, length, bounds); unknown fields rejected.
- [ ] No injection vectors (string-built queries/shell), no `eval`/dynamic execution, no unsafe deserialization.
- [ ] No secrets, tokens, or PII in the diff or logs.
- [ ] Errors are generic outward; no stack traces/internals leaked.

**Test quality**
- [ ] Tests exist for new behavior and cover edge cases, not just the happy path.
- [ ] Tests assert real behavior (no tautologies, no testing mocks only).
- [ ] No disabled/skipped/weakened tests.

**Engineering quality**
- [ ] Matches existing code style; typed strictly; no dead code.
- [ ] Changes are small and reviewable; commit-worthy as one unit.

## Reporting

Findings are written into the task file's section 7 table with severity:

- **blocker** — must fix before merge (correctness, security, broken verify).
- **major** — should fix before merge (missing edge-case test, scope creep).
- **minor** — recommendation; human decides at Gate B.

The reviewer appends its own verify event (`--actor reviewer`) to the metrics log, then records a `review_round` result in the task file.

**Verdict PASS** = zero blockers and zero majors. The implementer disputes a finding at most once, with reasoning; the human arbitrates.
