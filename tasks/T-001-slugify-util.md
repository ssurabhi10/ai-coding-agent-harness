# Task T-001: slugify utility

**Status:** review_passed (awaiting human merge — Gate B)
**Risk level:** low
**Created by:** human (via approved MVP build order)
**Created at:** 2026-12-26T20:02:00Z

## 1. Task description

Add a small, well-tested `slugify` utility to `src/` that converts arbitrary display strings (e.g. article or portfolio names) into URL-safe slugs. This is the example task that demonstrates the full harness workflow end-to-end.

## 2. Context

First `src/` code in the repo. No existing conventions to match beyond the harness's own TypeScript strictness (see `tsconfig.json`). Will later be reused by Equity Intelligence for human-readable identifiers.

## 3. Acceptance criteria

- [ ] AC-1: `slugify("Hello World")` returns `"hello-world"`.
- [ ] AC-2: Runs of non-alphanumeric characters collapse to a single hyphen; no leading/trailing hyphens (`"  --Hello, World!!  "` → `"hello-world"`).
- [ ] AC-3: Accented characters are transliterated to ASCII (`"Crème brûlée"` → `"creme-brulee"`).
- [ ] AC-4: Empty or symbol-only input returns `""` (`"!!!"` → `""`, `""` → `""`).
- [ ] AC-5: Non-string input throws a `TypeError` (input validation).
- [ ] AC-6: All behavior above is covered by unit tests; `npm run verify -- --task T-001` passes.

## 4. Constraints

- No new runtime dependencies.
- Only `src/slugify.ts`, `src/slugify.test.ts`, this task file, and `metrics/events.jsonl` may change.
- Must pass the repo's strict TypeScript config and eslint rules.

## 5. Test plan

- Unit tests for AC-1…AC-5 including edge cases: consecutive separators, leading/trailing separators, already-valid slugs, digits preserved, uppercase folded.
- Verification: `npm run verify -- --task T-001` (lint + typecheck + tests).

## 6. Plan (agent fills — before any code)

**Approach:** Single pure function `slugify(input: string): string`. Unicode-normalize to NFKD and strip combining marks for transliteration, lowercase, map runs of non-`[a-z0-9]` to one hyphen, trim edge hyphens. Validate `typeof input === "string"` first and throw `TypeError` otherwise.

**Files expected to change:**
- `src/slugify.ts` — new, the utility
- `src/slugify.test.ts` — new, unit tests for AC-1…AC-5
- `tasks/T-001-slugify-util.md` — status/record updates
- `metrics/events.jsonl` — lifecycle events appended by scripts

**Verification commands:**
- `npm run verify -- --task T-001`

**Human approval (required for medium/high risk):** not required (low risk) — task created as part of the approved MVP build order.

## 7. Review findings (reviewer fills)

Independent reviewer: separate subagent session `ses_d4d3b5ec4ffezaZ4H8QNhnGaRX` (no shared implementer context). It ran `npm run verify -- --task T-001 --actor reviewer` itself: PASS. Verdict: **PASS** (zero blockers, zero majors).

| Round | Finding | Severity (blocker/major/minor) | Resolution |
|---|---|---|---|
| 1 | `src/slugify.ts:12-23` — no length bound on input; security checklist calls for validating bounds | minor | Fixed: `MAX_INPUT_LENGTH = 512`, throws `RangeError`, boundary tests added |
| 1 | `src/slugify.test.ts` — no test for non-Latin scripts (implicit behavior undocumented) | minor | Fixed: tests document CJK/Cyrillic → `""`, mixed `CAFÉ 日本` → `"cafe"` |

## 8. Execution record (filled as work happens)

- **Task ID:** T-001
- **Started / ended:** 2026-12-26T14:32:11Z / 2026-12-26T14:45Z (workflow complete; merge pending human)
- **Changed files:** src/slugify.ts, src/slugify.test.ts, tasks/T-001-slugify-util.md, metrics/events.jsonl
- **Verification results:**
  - Implementer run: `OVERALL: PASS` (lint 0, typecheck 0, tests pass; 1794ms) — recorded by script in `metrics/events.jsonl`
  - **Reviewer independent run: PASS** (`--actor reviewer` event in log) — reviewer trusted only its own run
  - Post-fix run: `OVERALL: PASS` (all steps exit 0)
- **Review rounds / findings:** 1 round, 2 findings (0 blockers, 0 majors, 2 minors — both adopted)
- **Fix iterations:** 1
- **Human approval status:** pending (Gate B — merge is human-only)
- **Model:** growwcorp/fireworks/Kimi_K3 (implementer); reviewer = separate subagent session
- **Tokens / cost:** unavailable — manual fallback (no programmatic capture yet; spike S1 resolved as "not yet wired")
