# ADR-001: Harness scope — thin gates over OpenCode, not an agent framework

- **Status:** Accepted
- **Date:** 2026-12-26
- **Deciders:** Repo owner (human), with staff-engineer agent input
- **Context:** Project inception

## Context

AI coding agents (OpenCode + Kimi) produce unreliable output when given freedom without structure. The market response is usually "agent frameworks": orchestrators, planners, multi-agent swarms, dashboards. These add autonomy and complexity precisely where the problem is a lack of discipline. The owner is also learning to be an AI-native Staff Engineer — the harness must be small enough to hold in one head and inspect end-to-end.

## Decision

Build the **smallest reusable harness that enforces an 8-step workflow through gates**:

1. OpenCode native features (project-local config, `AGENTS.md` instructions, permissions, separate sessions/subagents) provide the machinery.
2. Custom code is limited to: a verify script, a metrics event writer/reader, and a task template. TypeScript/Node only.
3. Everything else is **convention and documentation**, enforced by human gates.
4. Two human gates are non-negotiable: plan approval (Gate A) and merge (Gate B). The agent structurally cannot push or merge.
5. Metrics are append-only local files; no database, no dashboard, no services.

## Alternatives considered

| Option | Why rejected |
|---|---|
| **A. Autonomous agent framework** (planner/executor/critic loop in code) | Autonomy is the failure mode we're controlling for; huge build cost; uninspectable; contradicts "human approval before merge". |
| **B. Adopt an existing framework** (LangGraph-style orchestration, etc.) | Heavy dependency for a single-developer workflow; we'd debug the framework instead of the work; learning value shifts from engineering judgment to framework config. |
| **C. Pure conventions, no scripts** | Gates wouldn't be enforced (verify by agent claim); no metrics capture; nothing to reuse in Equity Intelligence. |
| **D. CI-service-centric** (GitHub Actions as the only gate) | Slower feedback loop than local verify; requires push infrastructure we explicitly forbid agents from using; still useful *later* as an addition, not a replacement. |

## Consequences

**Positive:**
- Every workflow step is inspectable in plain files; no hidden runtime state.
- Fast local feedback (verify in seconds, not CI minutes).
- Directly transferable to the Equity Intelligence repo.
- Small surface area = small security surface.

**Negative / accepted costs:**
- Some steps are manual (Gate A/B, metrics spikes) — accepted as the price of control.
- No parallelism across tasks — accepted; multi-agent use requires per-task justification.
- Token/cost capture may stay manual in MVP (Spike S1) — accepted over fabrication.

**Neutral:**
- If metrics later prove a convention isn't pulling its weight, it gets removed via ADR — the harness itself is subject to its own change control.

## Validation

This ADR is validated by Phase 1's baseline-vs-harness metrics comparison (see METRICS_AND_EVALUATION.md §4). If the harness cohort shows no improvement in success rate within the overhead budget, revisit this decision.
