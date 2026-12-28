# Roadmap

Status: Draft v1 · Rule: each phase ships working, measured increments — no big-bang builds

## Phase 0 — Documentation & scope ✅ (this change)

Deliverables: README, AGENTS.md, 7 docs, ADR-001.
Exit: human approves the docs; assumptions confirmed or corrected.

## Phase 1 — Minimum viable harness (MVP)

Goal: one real task driven end-to-end through all 8 steps, by hand + thin scripts.

| Task | Deliverable | Notes |
|---|---|---|
| T-101 | `opencode.json` (project-local): permissions per SECURITY doc; instructions = AGENTS.md | Validates Spike S3 (bash pattern deny). |
| T-102 | `package.json` + TS toolchain; `tasks/TEMPLATE.md`; `tasks/` README | npm scripts as the only CLI surface. |
| T-103 | `scripts/verify` → `npm run verify` = lint + typecheck + tests; emits `verify` event to `metrics/events.jsonl` | Includes tests for the event writer. |
| T-104 | `.gitignore` (secrets, node_modules, local noise) | — |
| T-105 | Metrics summary script (`npm run metrics:summary`) + tests | Reads JSONL, prints per-task + aggregate table. |
| T-106 | Spike S1: token/cost programmatic capture via OpenCode API → ADR-002 | Fallback = manual entry. |
| T-107 | Spike S2: reviewer as `.opencode/agents/` subagent → validate config shape | Fallback = separate session w/ review prompt template. |
| T-108 | Run 5 baseline tasks (no gates) + 5 harness tasks; first metrics comparison | Go/no-go for Phase 2. |

Exit: MVP acceptance criteria in PRODUCT_REQUIREMENTS.md §7 all green.

## Phase 2 — Reliability automation

Only if Phase 1 metrics justify it.

- Reviewer subagent formalized (if S2 validated) with a strict input contract: AC + diff only.
- Review prompt template + reviewer checklist file.
- OpenCode plugin/hook to auto-emit lifecycle events (validates plugin API; ADR required).
- Task-file linter: status transitions legal, AC present, verify evidence present.
- GitHub PR flow (human still merges; `gh` CLI used by human only).

## Phase 3 — Transfer to Equity Intelligence

- New repo for the domain app; harness conventions copied via template.
- Domain additions: market-data MCP servers (project-local), data-pipeline verify steps, domain security review (financial data handling).
- Harness repo continues as the lab for workflow experiments.

## Explicitly not on the roadmap

Web dashboard · multi-agent orchestration · auto-deploy · auto-push/merge · SaaS-ification. Adding any of these requires a new ADR overriding ADR-001.

## Change control

Roadmap changes happen via ADR + human approval. Agents never extend scope on their own.
