# Metrics & Evaluation

Status: Draft v1 · Principle: measure reliability, not activity

## 1. What we measure and why

| Metric | Definition | Why |
|---|---|---|
| **Cycle time** | `intake_at → merged_at` wall time per task | Is the harness actually faster than pure manual work? |
| **First-pass verify rate** | % of tasks where the first `verify` run exits 0 | Measures implementation reliability. |
| **Review iterations** | Fix-loop rounds per task (0 = clean first review) | Measures diff quality; target trend: down. |
| **Escalation rate** | % of tasks hitting the 3-round cap | Measures task sizing & agent capability fit. |
| **Human rework** | Changes the human makes at Gate B before merging | Measures true independence of the pipeline. |
| **Success rate** | % of tasks merged without human code rework | The headline reliability number. |
| **Duration per stage** | plan / implement / verify / review / fix, each timestamped | Finds where time goes. |
| **Tokens & cost per task** | Input/output tokens and $ (per stage if possible) | Cost discipline; model comparison. |
| **Scope creep** | Files changed vs files declared in the approved plan | Measures plan fidelity. |

## 2. Data capture — `metrics/events.jsonl`

Append-only, one JSON object per line, written by scripts (never hand-edited):

```json
{"v":1,"ts":"2026-12-26T10:00:00Z","task":"T-001","event":"task_created","actor":"human"}
{"v":1,"ts":"2026-12-26T10:05:12Z","task":"T-001","event":"plan_approved","actor":"human"}
{"v":1,"ts":"2026-12-26T10:20:41Z","task":"T-001","event":"verify","actor":"agent","stage":"implement","result":"pass","duration_ms":4200,"details":{"lint":"pass","typecheck":"pass","tests":{"total":12,"failed":0}}}
{"v":1,"ts":"2026-12-26T10:35:00Z","task":"T-001","event":"review_round","actor":"reviewer","round":1,"findings":3}
{"v":1,"ts":"2026-12-26T10:58:00Z","task":"T-001","event":"merged","actor":"human","duration_ms":3480000,"tokens":{"input":null,"output":null},"cost_usd":null}
```

Rules:
- `actor` ∈ `human | agent | reviewer | script`.
- Events are immutable; corrections are new events, never edits.
- `tokens`/`cost_usd` are `null` until Spike S1 resolves programmatic capture; manual entry from the session UI is the MVP fallback (recorded as a `tokens_recorded` event, `actor: human`).

## 3. Token/cost capture — the honest plan

- **Phase 1 (spike S1):** investigate the OpenCode server HTTP API (`opencode api …`, `/openapi.json`) for per-session message/token/cost data. Outcome documented in an ADR.
- **Fallback:** human copies totals from the session UI into the task file at merge; summary script ingests them. Less precise, still useful for trend lines.
- **Not acceptable:** estimating tokens from text length or claiming capture we don't have.

## 4. Evaluation method

1. **Baseline first (Phase 1, tasks T-001…T-005):** run small real tasks *without* the harness gates (just OpenCode + manual care), recording the same metrics. This is the control group.
2. **Harness cohort (tasks T-006+):** full 8-step workflow. Compare cohorts on: success rate, cycle time, human rework, cost.
3. **Review cadence:** after every 5 tasks, run `npm run metrics:summary`; record the comparison in `docs/DECISIONS/` as an ADR if it changes the design.

### Target thresholds (initial, adjustable by ADR)

| Metric | Target |
|---|---|
| Success rate (no human code rework) | ≥ 80% |
| First-pass verify rate | ≥ 60% and rising |
| Median review iterations | ≤ 1 |
| Escalation rate | ≤ 15% |
| Harness overhead vs baseline cycle time | ≤ +25% |

## 5. Anti-gaming rules

- An event log nobody reads is worthless: the summary is reviewed every 5 tasks (see above).
- Metrics never reward speed alone: a "fast" task with human rework counts as failure.
- Verify results in the log must come from the script, not agent claims — the verify script emits its own event.
- Sample size honesty: with < 10 tasks, report raw numbers, not percentages-as-proof.
