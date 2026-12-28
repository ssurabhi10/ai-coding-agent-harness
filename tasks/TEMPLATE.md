# Task T-XXX: <short title>

> Copy this file to `tasks/T-<id>-<slug>.md` and fill every section.
> A task with ambiguous acceptance criteria must be clarified before planning.

**Status:** draft
**Risk level:** low | medium | high
**Created by:** human | agent
**Created at:** YYYY-MM-DDTHH:MM:SSZ

## 1. Task description

<One paragraph: what needs to change and why.>

## 2. Context

<Background, links to related code/docs, prior decisions. What does the agent need to know that isn't in the code?>

## 3. Acceptance criteria

<Binary, testable statements. The reviewer checks each one against the diff.>

- [ ] AC-1: …
- [ ] AC-2: …
- [ ] AC-3: …

## 4. Constraints

<Hard limits: files/areas that must not be touched, performance bounds, compatibility requirements, security requirements.>

- …

## 5. Test plan

<What proves the ACs? New/updated tests, commands to run, edge cases to cover.>

- …

## 6. Plan (agent fills — before any code)

**Approach:** <2-5 sentences.>

**Files expected to change:**
- `path/to/file.ts` — <what changes>

**Verification commands:**
- `npm run verify -- --task T-XXX`

**Human approval (required for medium/high risk):** approved by ___ at ___ | not required (low risk)

## 7. Review findings (reviewer fills)

| Round | Finding | Severity (blocker/major/minor) | Resolution |
|---|---|---|---|
| | | | |

## 8. Execution record (filled as work happens)

- **Task ID:** T-XXX
- **Started / ended:** … / …
- **Changed files:** …
- **Verification results:** <paste summary lines from `npm run verify` — failures stay visible>
- **Review rounds / findings:** …
- **Fix iterations:** …
- **Human approval status:** pending | approved | rejected
- **Model:** …
- **Tokens / cost:** <from session UI, or "unavailable — manual fallback">
