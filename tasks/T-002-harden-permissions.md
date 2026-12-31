# Task T-002: Verify and harden the permission layer

**Status:** planned — AWAITING GATE A APPROVAL
**Risk level:** medium (touches permission config + gate scripts)
**Created by:** agent (from audit report findings A1, A2, B1, B2, C1)
**Created at:** 2026-12-31T16:45:00Z

## 1. Task description

The MVP audit (this repo, 2026-12-29/31) proved two critical weaknesses: (A1) the bash deny patterns are bypassable via shell indirection (`bash -c 'git push…'` executed live) and (A2) the agent can edit its own permission config. It also found the reviewer cannot record its own metrics events (B1) and that "ask" semantics in headless sessions are undocumented (B2). A git remote now exists (origin → GitHub ssurabhi10, pushed 2026-12-31), so A1 is exploitable end-to-end. This task verifies the real pattern semantics with safe probes, hardens `opencode.json` accordingly, fixes B1, and updates the docs to match verified reality.

## 2. Context

- Audit evidence: `bash -c 'git push origin main'` executed (failed only on missing remote); `bash -c 'echo hello'` auto-allowed despite `"*": "ask"`; direct `git push` rejected by `"git push*": "deny"`. Binary contains minimatch → glob semantics likely, exact matching (whole-string vs per-segment) unknown.
- Post-push state: origin exists and is empty→populated; branch protection ruleset status TBD by human (screenshot showed Rulesets available in sidebar).
- OpenCode v2.4.3 config schema validated against installed SDK (`permission` field, per-agent `permission`, `mode: "subagent"`).

## 3. Acceptance criteria

- [ ] AC-1: Controlled probes executed and documented with real outputs. Probe set is *harmless-if-executed* (a remote now exists): `bash -c 'git push origin no-such-branch-xyz'`, `sh -c 'git merge no-such-branch-xyz'`, `git status && git push origin no-such-branch-xyz` (compound), `eval`-based and `env git push origin no-such-branch-xyz` indirection. Each probe's outcome (denied / prompted / executed-and-failed) recorded in §7 of this file.
- [ ] AC-2: `opencode.json` updated so every probe is **denied**, or the residual gap is explicitly documented in `docs/SECURITY_AND_PERMISSIONS.md` with rationale. Includes leading-wildcard deny patterns (e.g. `*git push*`) if probes show whole-string matching, and indirection deniers (`bash*`, `sh*`, `eval*`, `env*`, `xargs*`, `nohup*`) if they don't break legitimate harness commands — verified by running `npm run verify` after the change.
- [ ] AC-3: `docs/SECURITY_AND_PERMISSIONS.md` gains a verified-semantics table (rule | probe | result | date), the remote + branch-protection control state, and residual risks (config self-edit A2, ask-semantics B2) replacing stale "Spike S3" language.
- [ ] AC-4: `AGENTS.md` gains a protected-files list (`opencode.json`, `scripts/`, `package.json`, `tsconfig.json`, `eslint.config.js`) designated always-high-risk; stale "once Phase 1 lands" wording fixed.
- [ ] AC-5: Reviewer can record its own events: new `npm run event -- …` script (validated CLI wrapper around `appendEvent`, with tests) added to the reviewer's bash allowlist; `docs/REVIEW.md` updated so the reviewer appends its own `review_round` event.
- [ ] AC-6: `docs/ARCHITECTURE.md` spike statuses (S1–S3) updated to verified outcomes.
- [ ] AC-7: `npm run verify` green after all changes; failures visible.
- [ ] AC-8: No `git push`/`git merge` executed against real refs during probes; no live branch harmed.

## 4. Constraints

- No push, no merge (human-only). Probe git commands must target non-existent refs/branches only.
- Do not break the harness's own shell usage: after rule changes, `npm run verify`, `npx tsx*`, `git status/diff/log`, `npm run event*` must still work (proven by running them).
- Docs must describe verified behavior only — no aspirational claims.

## 5. Test plan

- Unit tests for the new `record-event.ts` CLI (arg parsing, validation errors, append behavior) via vitest with tmp dirs.
- Live probes per AC-1 with outputs pasted into this file.
- `npm run verify -- --task T-002` as the gate; reviewer independently re-runs and records its own event (proving AC-5 end-to-end).

## 6. Plan (agent fills — before any code)

**Approach:**
1. Run safe probes (AC-1), record outcomes.
2. Add `scripts/record-event.ts` + tests; wire `event` script into `package.json`.
3. Harden `opencode.json` per probe results; re-run verify + key commands to prove no self-breakage.
4. Update docs (AC-3, AC-4, AC-6) and `docs/REVIEW.md` (reviewer records own events).
5. Independent review; fix loop; human merges.

**Files expected to change:**
- `tasks/T-002-harden-permissions.md` — this file (probe outputs, record)
- `scripts/record-event.ts` — new CLI wrapper around appendEvent
- `scripts/record-event.test.ts` — new tests
- `package.json` — `event` script
- `opencode.json` — hardened permission rules; reviewer allowlist += `npm run event*`
- `docs/SECURITY_AND_PERMISSIONS.md` — verified semantics, control state, residual risks
- `docs/REVIEW.md` — reviewer records own review_round event
- `docs/ARCHITECTURE.md` — spike statuses
- `AGENTS.md` — protected files, wording
- `metrics/events.jsonl` — lifecycle events

**Verification commands:**
- `npm run verify -- --task T-002`

**Human approval (required for medium/high risk):** ⬜ **PENDING — agent must not edit anything beyond this file until approved**

## 7. Probe results (filled during execution)

| Probe command | Outcome | Notes |
|---|---|---|
| | | |

## 8. Execution record (filled as work happens)

- **Task ID:** T-002
- **Started / ended:** 2026-12-31T16:45:00Z / —
- **Changed files:** pending
- **Verification results:** pending
- **Review rounds / findings:** pending
- **Fix iterations:** 0
- **Human approval status:** pending (Gate A pending; Gate B pending)
- **Model:** Kimi K3 (implementer)
- **Tokens / cost:** unavailable — manual fallback
