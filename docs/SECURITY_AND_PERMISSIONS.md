# Security & Permissions

Status: Draft v1 · Scope: this repo + every agent session operating in it

## 1. Threat model

| Threat | Actor | Impact |
|---|---|---|
| Irreversible git actions (push, merge, force-push, history rewrite) | Agent error or prompt injection via task content | Unreviewed code lands on main/remotes; lost history. |
| Secret leakage (keys, tokens, .env contents) | Agent reads/env access, careless logging | Credential compromise. |
| Verification bypass (weakened tests, skipped checks) | Agent "making it pass" | False confidence; broken code merged. |
| Prompt injection via task files, dependency READMEs, tool output | External/untrusted content | Agent executes attacker intent. |
| Supply-chain risk (new dependencies) | Agent adding packages | Vulnerable/malicious deps. |
| Over-permissive tool use (arbitrary network, destructive shell) | Misconfiguration | Data exfiltration, data loss. |

## 2. Permission model (project-local `opencode.json`, Phase 1)

Defense in depth — three layers, weakest-link independent:

1. **OpenCode permission rules** (project-local config, global config untouched):
   - File edits: allowed **inside this repo only**.
   - Bash: default **ask** for anything non-trivial; read-only commands may be allow-listed.
   - **Deny** patterns for: `git push`, `git merge`, `git rebase`, `git reset --hard`, `git clean -f`, `rm -rf`, remote/network mutations (`curl -X POST` style), `npm publish`.
   - Web/network fetch: **ask** by default.
   - ⚠️ Exact pattern-matching capability for bash commands is **Spike S3** (see ARCHITECTURE.md). If pattern deny proves unreliable, layers 2–3 remain authoritative and bash defaults to `ask` for everything.
2. **Platform controls**: Git branch protection on `main` (require PR + human review), no agent-held push credentials. The agent's environment has no write access to remotes.
3. **Process gates**: Gate A (plan) and Gate B (merge) are human-only. AGENTS.md forbids self-approval.

## 3. Approval gates

| Gate | Approver | Blocks | Bypass possible? |
|---|---|---|---|
| A — Plan approval | Human | Any production code | No (process + AGENTS.md). |
| B — Merge | Human | Code reaching main | No (branch protection; agent has no push/merge capability). |
| Review pass | Independent reviewer agent | Progress to Gate B | No self-approval; reviewer ≠ implementer session. |
| Destructive ops | Human (per occurrence) | Deletes, force ops, history rewrite | Agent must ask every time. |

## 4. Secrets policy

- No secrets in code, config, task files, logs, or metrics events. Ever.
- Secrets live in `.env` (gitignored) or the shell environment; referenced via `process.env` / `{env:VAR}` patterns, never inline.
- `.gitignore` (Phase 1) covers: `.env*`, `*.pem`, `*.key`, `node_modules/`, local metrics if they could contain sensitive paths.
- Reviewer checklist includes scanning the diff for secret-shaped strings.
- No PII or secrets in logs/telemetry; mask if unavoidable.
- If a secret is ever committed: rotate immediately, then scrub history — human-led.

## 5. Secure code requirements for agent output

Agents must follow the secure-coding policy (OWASP Top 10 / CWE Top 25):

- Validate all external input (type, format, length, bounds); reject unknown fields.
- Parameterized queries/safe APIs — no string-concatenated queries or shell commands with user input.
- Context-appropriate output escaping.
- Standard libraries over custom security logic; no hand-rolled crypto; no `eval`/dynamic execution; no unsafe deserialization of untrusted data.
- Generic error messages outward; no stack traces/internals leaked.
- New dependencies: latest stable, well-maintained, justified in the task file, human-approved (dependency changes require asking — see AGENTS.md).

## 6. Auditability

- Every task leaves a trail: task file (plan, verify output, review rounds) + `metrics/events.jsonl`.
- Commits are small with clear messages; no history rewriting.
- Config changes to permissions require human approval like any other change — agents may not loosen their own constraints.
