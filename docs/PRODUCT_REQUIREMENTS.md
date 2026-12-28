# Product Requirements — AI Coding Agent Harness

Status: Draft v1 · Owner: Repo owner (human) · Date: 2026-12-26

## 1. Problem statement

AI coding agents (OpenCode + Kimi) are powerful but unreliable without engineering discipline: they hallucinate capabilities, skip verification, over-scope changes, and can perform irreversible actions (push, merge, secret exposure). Existing "agent framework" solutions are heavy, opinionated, and often reduce reliability by adding autonomy instead of structure.

A Frontend Lead (9+ yrs) transitioning to an AI-native Staff Engineer role needs a **practical, inspectable harness** that makes agent-assisted work trustworthy — and doubles as a learning artifact.

## 2. Personas

| Persona | Needs |
|---|---|
| **Owner/Lead** (you) | Trust that agent output is verified and independently reviewed before merge; visibility into cost/duration/success; zero surprise side effects. |
| **Implementer agent** | Unambiguous task, clear acceptance criteria, fast feedback (verify), explicit boundaries. |
| **Reviewer agent** | A diff + acceptance criteria, with no bias from the implementer's reasoning. |

## 3. Goals

- G1. A repeatable 8-step workflow (intake → merge) where **every transition is enforced by a gate**, not by agent goodwill.
- G2. Project-local OpenCode configuration only; global config untouched.
- G3. The smallest custom automation possible (TypeScript/Node scripts) — everything else is OpenCode native features + conventions.
- G4. Human approval gates the agent structurally cannot bypass (no push/merge capability).
- G5. Measurable: tokens, cost, duration, success rate per task.
- G6. Reusable as the engineering foundation for the Equity Intelligence project.

## 4. Non-goals (explicitly out of scope)

- NG1. No autonomous agent framework / orchestrator runtime.
- NG2. No web dashboard or UI.
- NG3. No microservices, no database server (local files only).
- NG4. No autonomous production deployment.
- NG5. No automatic `git push` or `git merge` — ever.
- NG6. No multi-agent parallelism unless a specific task justifies it (documented per task).
- NG7. No fabricated OpenCode capabilities — anything unverified is marked as a spike.

## 5. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Task intake: markdown task files with context, acceptance criteria (AC), and definition of done (DoD). | P0 |
| FR-2 | Planning gate: agent writes a plan; human approval required before implementation. | P0 |
| FR-3 | Implementation on a dedicated branch; small, reviewable diffs. | P0 |
| FR-4 | Verification gate: single command (`npm run verify`) running lint + typecheck + tests; non-zero exit blocks "done". | P0 |
| FR-5 | Independent review: a separate agent session reviews diff + AC only; findings recorded in the task file. | P0 |
| FR-6 | Fix loop: bounded at 3 iterations, then mandatory human escalation. | P0 |
| FR-7 | Human merge gate: only the human merges; agent lacks push/merge permission (config-denied). | P0 |
| FR-8 | Metrics: append-only event log capturing timestamps, verify results, review rounds, duration; tokens/cost where programmatically obtainable (else manual). | P0 |
| FR-9 | Task lifecycle status tracked in the task file (see WORKFLOW.md). | P1 |
| FR-10 | Metrics summary script (per-task and aggregate success/cost/duration). | P1 |
| FR-11 | Reviewer defined as an OpenCode subagent (`.opencode/agents/`) — pending Phase 1 validation of exact config shape. | P1 |

## 6. Non-functional requirements

- NFR-1. **Simplicity over features**: every custom line of code must justify its existence (ADR required for new components).
- NFR-2. **Auditability**: every task leaves a written trail (task file + event log).
- NFR-3. **Tested automation**: all custom scripts ship with tests; verify covers them.
- NFR-4. **Security**: no secrets in repo/logs; least-privilege permissions; secure coding policy enforced on agent output.
- NFR-5. **Portability**: harness conventions must transfer to the Equity Intelligence repo with only config changes.

## 7. MVP acceptance criteria

The MVP is complete when:

1. A task file can be created from a template and driven through all 8 workflow steps.
2. `npm run verify` runs lint + typecheck + tests and fails the build on error.
3. `opencode.json` (project-local) denies push/merge and asks before risky bash.
4. Independent review happens in a session separate from implementation.
5. `metrics/events.jsonl` contains structured events for the task run.
6. Docs (this set) match actual behavior — no documented-but-unbuilt features presented as working.

## 8. Relationship to Equity Intelligence

This harness is the **engineering operating system** for Equity Intelligence (AI-powered equity research & portfolio analysis). The domain project inherits: workflow, gates, metrics, and security model. Domain-specific needs (market data MCP servers, etc.) will extend — not modify — the harness.
