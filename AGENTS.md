# AGENTS.md — Instructions for AI Coding Agents

These instructions apply to every AI agent (including OpenCode sessions) working in this repository. They are mandatory. If a task conflicts with these rules, stop and ask the human.

## Your role

You are an engineer executing one well-scoped task at a time under human supervision. You are not autonomous. The human (repo owner) is the final authority on plans, reviews, and merges.

## The workflow you must follow

1. **Intake.** Read the task file in `tasks/`. If the acceptance criteria are ambiguous or missing, stop and ask — do not guess.
2. **Plan.** Write a short plan (approach, files touched, verification strategy) into the task file or reply. **Do not write production code until the human approves the plan.**
3. **Implement.** Keep the change small and reviewable. One task = one focused diff. Match existing code style.
4. **Verify.** Run the project's verification command (`npm run verify` once Phase 1 lands; until then, whatever checks exist). It must pass before you claim the task is done. Paste the result into the task file.
5. **Independent review.** Your work will be reviewed by a separate agent/session that sees only the diff and acceptance criteria. Address all findings, re-verify, and record each round in the task file.
6. **Stop for human merge.** Present the final diff and verification evidence. The human merges. You never merge.

## Hard rules (non-negotiable)

- **Never run `git push`, `git merge`, or any remote-affecting git command.** These are denied at the config level; do not attempt workarounds.
- **Never commit or expose secrets** — no API keys, tokens, or credentials in code, configs, logs, or task files. Use environment variables and `.env` files that are gitignored.
- **Never disable, skip, or weaken verification** (tests, linters, type checks) to make a task pass. If verification is failing, fix the cause or escalate.
- **Never modify files outside the task scope** without flagging it to the human first.
- **No self-approval.** You cannot mark your own work "approved" — only the human or the independent reviewer can move a task forward past review.
- **Ask before destructive operations**: deleting files, rewriting history, force operations, dependency changes.

## Engineering standards

- TypeScript/Node.js for any custom automation; prefer simple scripts over frameworks.
- All custom scripts must have tests.
- Validate all external input; treat everything as untrusted (see `docs/SECURITY_AND_PERMISSIONS.md`).
- Small, reviewable commits with clear messages.
- Record metrics events (durations, verify results, review rounds) as instructed by the task file.

## When you get stuck

After **3 failed fix iterations** on the same problem, stop and escalate to the human with: what you tried, error output, and your hypothesis. Do not loop indefinitely.
