# Workflow — The 8-Step Task Lifecycle

Status: Draft v1 · Related: [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md), [SECURITY_AND_PERMISSIONS.md](SECURITY_AND_PERMISSIONS.md)

## 1. Task states

```
draft → planned → approved → implementing → verifying → in_review
      → fixing (loop) → human_approved → merged → closed
                ↘ escalated (from any state, requires human decision)
```

The task file's `Status:` line is the source of truth. Only the human or the independent reviewer can move a task *past* review; the implementer never self-approves.

## 2. The 8 steps

### Step 1 — Intake (human + agent)
- Human creates `tasks/<id>-<slug>.md` from the template with: **context**, **acceptance criteria (AC)** — testable, binary pass/fail — and **definition of done (DoD)**.
- Agent reads it; if AC is ambiguous, the agent **stops and asks**. No guessing.
- Exit: status = `draft` with unambiguous AC.

### Step 2 — Planning & decomposition (agent)
- Agent writes a plan into the task file: approach, files to touch, verification strategy, estimated size.
- Large tasks are decomposed into sub-tasks, each with its own task file.
- Exit: status = `planned`.

### Step 3 — Human approval, Gate A (human)
- Human reviews the plan, edits or approves. **No code is written before this gate.**
- Exit: status = `approved`; human says "go".

### Step 4 — Implementation (agent)
- Agent implements on a dedicated branch (`task/<id>-<slug>`). Small diff, one concern.
- Commits are local-only. Push/merge are denied (see Security doc).
- Exit: status = `implementing` → ready for verification.

### Step 5 — Automated verification (agent, enforced by script)
- Agent runs `npm run verify` (lint + typecheck + tests). Must exit 0.
- The command's output and exit code are pasted into the task file. The verify script also appends a `verify` event to `metrics/events.jsonl`.
- **Enforcement:** the reviewer (Step 6) independently re-runs verify; the human sees the recorded output at Gate B. "Done" without green verify is invalid.
- Exit: status = `verifying` → passed.

### Step 6 — Independent review (separate agent session)
- A **different OpenCode session** (later: reviewer subagent) receives only: the task's AC and the diff. Not the implementer's plan, reasoning, or chat history — this prevents sycophancy and shared-context bias.
- Reviewer checks: AC coverage, correctness, security policy compliance, test quality, scope creep, secrets in diff.
- Findings are written into the task file as a numbered list; reviewer re-runs verify.
- Exit: status = `in_review` with findings (possibly zero).

### Step 7 — Fix & re-verification loop (implementer ↔ reviewer)
- Implementer addresses each finding (or disputes it with reasoning), re-runs verify.
- Reviewer re-reviews the updated diff.
- **Bounded: max 3 rounds.** Round 4 failure → status = `escalated`, and the implementer must present: what was tried, error output, hypothesis. The human decides.
- Every round appends a `review_round` event to the metrics log.
- Exit: findings = 0 → status = `human_approved` pending Gate B.

### Step 8 — Human approval & merge, Gate B (human)
- Human reviews: final diff, verify evidence, review trail, metrics.
- Human merges. The agent never merges. Branch protection enforces this at the platform level.
- Exit: status = `merged` → `closed`; final metrics event recorded.

## 3. Failure & retry policy

| Situation | Policy |
|---|---|
| Verify fails | Fix and re-run; counts toward fix-loop budget when it follows review findings. |
| Review findings disputed | Implementer writes reasoning; **human arbitrates** — agents don't argue past one round. |
| 3 fix rounds exhausted | Escalate to human with evidence and hypothesis. |
| Task proves too large | Decompose into sub-task files; parent blocked on children. |
| Agent stuck/blocked | Stop, document blocker, ask the human. No silent workarounds. |
| Scope discovery mid-task | Flag to human *before* touching out-of-scope files. |

## 4. Definition of done (per task)

1. All AC demonstrably met.
2. `npm run verify` green, output recorded.
3. Independent review passed with zero open findings.
4. No secrets, no out-of-scope changes in the diff.
5. Metrics events recorded; task file status updated.
6. Human merged.

## 5. Multi-agent rule

Default: **one implementer + one reviewer** per task. Additional parallel agents require explicit justification recorded in the task file (e.g., genuinely independent workstreams) and human approval at Gate A.
