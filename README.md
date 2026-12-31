# AI Coding Agent Harness

A minimal, reusable engineering harness that makes AI coding agents (OpenCode + Kimi) reliable — without building an autonomous agent framework.

**Core principle:** OpenCode already provides most of the machinery (instructions, subagents, permissions, sessions). This repo adds only the missing thin layer: task intake, verification gates, independent review, human approval gates, and metrics.

## What this is

- A set of **conventions, documentation, and small scripts** for running AI-assisted engineering tasks through a disciplined workflow:
  intake → plan → implement → verify → independent review → fix loop → human merge.
- A learning vehicle for AI-native full-stack engineering practice.
- The foundation that will later be applied to the **Equity Intelligence** project.

## What this is not

- Not an autonomous agent framework, orchestrator, or multi-agent swarm.
- Not a web dashboard, microservice system, or database-backed platform.
- Not a deployment pipeline. Nothing here pushes, merges, or deploys automatically.

## Repository layout

```
.
├── README.md                        # this file
├── AGENTS.md                        # instructions OpenCode agents follow
├── docs/
│   ├── PRODUCT_REQUIREMENTS.md      # goals, non-goals, requirements
│   ├── ARCHITECTURE.md              # components and data flow
│   ├── WORKFLOW.md                  # the 8-step task lifecycle
│   ├── SECURITY_AND_PERMISSIONS.md  # permission model and approval gates
│   ├── METRICS_AND_EVALUATION.md    # what we measure and how
│   ├── ROADMAP.md                   # phases from docs to MVP to Equity Intelligence
│   └── DECISIONS/
│       └── ADR-001-harness-scope.md # why a thin harness, not a framework
├── tasks/                           # (Phase 1) task intake files
├── scripts/                         # (Phase 1) verify + metrics glue (TypeScript/Node)
├── metrics/                         # (Phase 1) append-only event logs (gitignored or local)
└── opencode.json                    # (Phase 1) project-local OpenCode config
```

Items marked *(Phase 1)* do not exist yet — only documentation exists today.

## Quickstart (once Phase 1 lands)

1. Create a task file from `tasks/TEMPLATE.md`.
2. Start an OpenCode session in this repo; the agent reads `AGENTS.md` and the task file.
3. Approve the plan, let the agent implement, and require `npm run verify` to pass.
4. Get independent review from a separate OpenCode session (reviewer agent).
5. You — the human — review and merge. Always.

## Docs index

- [Project Status](docs/STATUS.md) — current state, features, and immediate next steps
- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Workflow](docs/WORKFLOW.md)
- [Security & Permissions](docs/SECURITY_AND_PERMISSIONS.md)
- [Metrics & Evaluation](docs/METRICS_AND_EVALUATION.md)
- [Roadmap](docs/ROADMAP.md)
- [ADR-001: Harness Scope](docs/DECISIONS/ADR-001-harness-scope.md)
