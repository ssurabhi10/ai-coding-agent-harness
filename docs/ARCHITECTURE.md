# Architecture — AI Coding Agent Harness

Status: Draft v1 · Supersedes: none · Related: [ADR-001](DECISIONS/ADR-001-harness-scope.md)

## 1. Architectural principle

> **OpenCode is the runtime. The harness is conventions + gates.**

We do not build an orchestrator. OpenCode already provides: session management, instruction files (`AGENTS.md`), project-local config (`opencode.json(c)`), permission rules, subagents, MCP tools, and plugins/hooks. The harness composes these with a thin layer of task files, scripts, and gates.

## 2. Components

| # | Component | Type | Responsibility |
|---|---|---|---|
| C1 | Task file (`tasks/<id>-<slug>.md`) | Convention (markdown) | Intake: context, AC, DoD, plan, review findings, status. Single source of truth per task. |
| C2 | `AGENTS.md` | OpenCode instructions | Behavioral contract for every agent in the repo. |
| C3 | Implementer (primary OpenCode session) | OpenCode native | Plans (after approval), implements, runs verify, fixes review findings. |
| C4 | Verify gate (`scripts/verify`) | Custom TS/Node script | Runs lint + typecheck + tests; exit code is the gate. Also emits metrics events. |
| C5 | Reviewer (separate OpenCode session / subagent) | OpenCode native | Reviews diff + AC only. No access to implementer's plan/reasoning — reduces sycophancy and shared-context bias. |
| C6 | Permission config (`opencode.json`) | OpenCode native | Denies push/merge; asks on risky bash; allows in-repo edits. Project-local. |
| C7 | Human gates | Process | Gate A: plan approval. Gate B: merge approval. Only the human merges. |
| C8 | Metrics store (`metrics/events.jsonl`) | Local file (append-only JSONL) | Durable event log for duration, verify results, review rounds, tokens/cost. |
| C9 | Metrics summary script | Custom TS/Node script (Phase 1) | Aggregates events into per-task and global stats. |

## 3. Data flow

```
tasks/<id>.md ──► Implementer session ──► plan ──► [HUMAN GATE A]
      │                                              │ approved
      ▼                                              ▼
   status=planned                            implementation (branch)
                                                     │
                                                     ▼
                                          scripts/verify (exit 0?) ──► events.jsonl
                                                     │
                                                     ▼
                                          Reviewer session (diff + AC only)
                                          findings ──► tasks/<id>.md
                                                     │
                                          ┌──────────┴───────────┐
                                          ▼                      ▼
                                     findings = 0            findings > 0
                                          │                      │ fix loop (≤3)
                                          ▼                      ▼
                                   [HUMAN GATE B]          re-verify → re-review
                                   human merges            (escalate after 3)
```

## 4. OpenCode integration points

Verified against OpenCode V2 docs (skill reference):

- **Project-local config**: `opencode.json(c)` at repo root (or `.opencode/opencode.json(c)`), merged over and overriding global config. Global config is never edited.
- **Config fields used**: `permissions`, `agents`, `instructions`. Live-reloaded on save.
- **Instruction file**: `AGENTS.md` at repo root, read by agents in this project.
- **Plugins/hooks** (future, Phase 2+): could automate event emission on session/tool events. Marked as future — not required for MVP.

**Explicitly unverified (Phase 1 spikes, not assumed):**
- S1. Programmatic access to per-session token/cost data (candidate: OpenCode HTTP API / `opencode api`). Fallback: manual entry from session UI.
- S2. Exact frontmatter/config shape for a reviewer subagent under `.opencode/agents/`.
- S3. Whether permission rules can pattern-match specific bash commands (`git push`) reliably enough to rely on as the sole control. Defense-in-depth: branch protection + human-only merge remain the primary control.

## 5. Technology choices

| Choice | Rationale |
|---|---|
| TypeScript + Node 20+ | Only for glue scripts; matches owner's stack direction; typed, testable. |
| npm scripts as the CLI surface | No framework, no build tooling beyond `tsc`/tsx; `npm run verify` is the single gate command. |
| Markdown task files | Diffable, reviewable, version-controlled; no DB needed. |
| JSONL event log | Append-only, greppable, stream-processable later; no schema migrations. |
| Vitest (Phase 1, tentative) | Lightweight test runner for glue scripts; final choice made in Phase 1 with justification. |

## 6. Failure modes & mitigations

| Failure | Mitigation |
|---|---|
| Agent claims done without verify | Verify gate exit code + reviewer re-checks + AGENTS.md rule; human sees verify output in task file. |
| Reviewer influenced by implementer | Reviewer gets only diff + AC; separate session, no shared history. |
| Infinite fix loops | Hard cap of 3 iterations; mandatory escalation with hypothesis. |
| Agent pushes/merges | Config deny (if S3 validates) + branch protection + human-only merge. Defense in depth. |
| Secrets leak into repo/logs | `.gitignore`, env-var pattern, reviewer checks diffs for secrets, secure-coding policy. |
| Harness overgrowth | ADR required for any new component; ROADMAP gates scope. |
