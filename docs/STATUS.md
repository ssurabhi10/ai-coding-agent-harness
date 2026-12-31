# Project Status — AI Coding Agent Harness

Last updated: 2026-12-31 · Repo state: MVP complete, pushed to GitHub (currently PRIVATE — public flip pending), hardening phase next

## 1. About this project

A minimal, reusable engineering harness that makes AI coding agents (OpenCode + an LLM) reliable — **without building an autonomous agent framework**.

The core idea: OpenCode already provides the machinery (instructions, permissions, subagents, sessions). This project adds only the missing thin layer — task intake, verification gates, independent review, human approval gates, and metrics — and enforces an 8-step workflow:

```
intake → plan → [human gate: plan approval] → implement → automated verify
→ independent review (separate session) → fix loop (max 3 rounds)
→ [human gate: merge] → metrics recorded
```

Every gate is documented, and the harness is honest about what is *technically enforced* versus *convention*. It was built iteratively with an AI agent, including a self-audit that found real security holes (see `docs/`).

Later, this harness becomes the engineering foundation for **Equity Intelligence**, an AI-powered equity research and portfolio analysis platform.

## 2. Features (built and working)

| Feature | What it does | Proof |
|---|---|---|
| Task intake | Markdown task template: description, context, acceptance criteria, constraints, test plan, risk level, execution record | `tasks/TEMPLATE.md` |
| Execution convention | Plan-before-edit, declared file list, verification commands, risk-based approval (low/medium/high) | `tasks/README.md` |
| Verification gate | `npm run verify` = lint + typecheck + tests; failures stay visible; exit-code gating; results self-recorded to metrics | `scripts/verify.ts` |
| Metrics log | Append-only JSONL event log with strict schema validation (unknown fields rejected, corrupt lines fail loudly) | `scripts/lib/events.ts` |
| Metrics summary | Per-task + aggregate stats: duration, first-pass verify rate, review rounds, escalations, cost | `scripts/metrics-summary.ts` |
| Independent review | Separate reviewer session/subagent with no implementer context; inspects actual diff; checklist + severity model | `docs/REVIEW.md`, `opencode.json` |
| Permission layer | Project-local OpenCode config: deny push/merge/destructive git, reviewer subagent has edit denied | `opencode.json` |
| Human gates | Plan approval (Gate A) + merge approval (Gate B); agents structurally blocked from pushing | `AGENTS.md` |
| Demonstrated workflow | Example task T-001 (`slugify` util) ran the full loop: plan → implement → verify → independent review (PASS, 2 minors) → fix → re-verify | `tasks/T-001-slugify-util.md` |
| Self-audit | Full security/architecture audit by a second agent pass, with live probes | audit report (2026-12-29/31) |

**Quality:** 34 automated tests, lint + strict typecheck green, zero known dependency vulnerabilities.

## 3. Features remaining to build

**Phase 1 completion (hardening):**
- T-002: permission-layer hardening — verified pattern semantics, indirection-proof deny rules, reviewer records its own metrics events, docs synced to verified behavior (planned, awaiting approval)
- Token/cost capture from OpenCode sessions (currently manual/null)

**Phase 2 (reliability automation):**
- `permission.ask` plugin hook — programmatic enforcement that can inspect *expanded* commands (the real fix for shell-indirection bypasses)
- Task-file linter: enforces status transitions and that medium/high-risk tasks have recorded plan approval
- CI: run `npm run verify` on every PR (GitHub Actions)
- Baseline-vs-harness metrics comparison (needs ~10 completed tasks)

**Phase 3 (transfer):**
- Extract harness as a reusable template repo
- Bootstrap Equity Intelligence with these conventions + market-data MCP servers

## 4. Current status

- ✅ Phase 0 (docs & scope) and MVP **complete**; pushed to GitHub on 2026-12-31 (**repo still PRIVATE** — user intends to flip to public; verified 404 on public URL at last update)
- ✅ T-001 example task: full workflow demonstrated end-to-end with independent review
- ✅ MVP audit complete: findings documented, critical items identified honestly
- 🟡 **T-002 (permission hardening): planned, awaiting human plan-approval (Gate A)**
- 🟡 Branch protection: `protect-main` ruleset created (4 rules) but **NOT enforced while private** (GitHub Free limitation, confirmed via settings banner); enforcement should activate on public flip — verify banner is gone
- ⚠️ Commit author email still the corporate address; rewrite is step 1 below and must happen **before** the public flip
- ⚠️ Known open risks (documented, fix planned in T-002): shell-indirection bypass of deny rules; agent can edit its own permission config; reviewer events currently recorded by implementer

## 5. Immediate next steps (in order — before anything else)

1. **Rewrite commit author email** (one-time, safe only because the repo has zero external clones; must happen before step 2):
   `git config user.email <personal-noreply>` → `git rebase --root --exec 'git commit --amend --no-edit --reset-author'` → `git push --force-with-lease origin main`
2. **Flip the repo to public**: Settings → General → Danger Zone → Change visibility → Public.
3. **Confirm ruleset enforcement**: the "won't be enforced" banner on Settings → Rulesets must be gone after step 2; `protect-main` should show Active. If the banner persists, the platform-control gap stays open and must be recorded in `docs/SECURITY_AND_PERMISSIONS.md`.
4. **Approve the T-002 plan** (`tasks/T-002-harden-permissions.md`) — Gate A. A git remote now exists and the deny-rule bypass is proven, so this is the highest-value work available.
5. Only then: continue Phase 1/2 per `docs/ROADMAP.md`.
