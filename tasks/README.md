# Task Execution Convention

Every unit of agent work in this repo follows this convention. It exists so that work is plannable, verifiable, reviewable, and auditable — without any framework.

## Creating a task

1. Copy `tasks/TEMPLATE.md` → `tasks/T-<id>-<slug>.md` (ids are sequential: T-001, T-002, …).
2. Fill sections 1–5 (description, context, acceptance criteria, constraints, test plan) and set the **risk level**:
   - **low** — docs, comments, isolated utils with tests, no shared-state or security surface.
   - **medium** — touches multiple modules, build/config, dependencies, or data handling.
   - **high** — auth, secrets, permissions, money/privacy-relevant logic, destructive operations.

## Execution rules (binding for every agent)

1. **Plan before editing.** Section 6 of the task file must contain the approach, the *exact* files expected to change, and the verification commands — written before any code is touched.
2. **Approval by risk.** Low-risk tasks may proceed once the plan is written. **Medium and high-risk tasks wait for explicit human approval** recorded in section 6. When in doubt, treat the task as the higher risk level.
3. **Stay in scope.** Only the declared files may change. Discovering more work → flag it to the human before touching anything else.
4. **Verify honestly.** Run the declared verification commands and paste the real output into section 8. Failures stay visible. `npm run verify` must exit 0 before review.
5. **Independent review.** A separate reviewer session/subagent inspects the actual diff (see `docs/REVIEW.md`). The implementer never approves their own work.
6. **Fix loop is bounded.** Max 3 review rounds, then escalate to the human with evidence and a hypothesis.
7. **Record everything.** Section 8 (execution record) is completed as work happens; lifecycle events go to `metrics/events.jsonl` via the verify script and `--task` flag.
8. **Human merges.** The agent stops at review-passed. Push and merge are human-only actions.

## Status values

`draft → planned → approved → implementing → verifying → in_review → fixing → review_passed → merged/closed` (or `escalated` from any state).
