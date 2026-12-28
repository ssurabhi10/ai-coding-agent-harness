/**
 * Metrics summary: reads metrics/events.jsonl and prints per-task and
 * aggregate reliability stats (docs/METRICS_AND_EVALUATION.md).
 *
 * Reports only what the log actually contains — nulls stay visible.
 *
 * Usage: npm run metrics:summary [-- --file path/to/events.jsonl]
 */
import { pathToFileURL } from "node:url";
import {
  DEFAULT_EVENTS_PATH,
  readEvents,
  type HarnessEvent,
} from "./lib/events.ts";

export interface TaskSummary {
  task: string;
  firstEventAt: string;
  lastEventAt: string;
  durationMs: number;
  verifyRuns: number;
  verifyPasses: number;
  verifyFails: number;
  /** Result of the first verify run; null if never verified. */
  firstPassVerify: boolean | null;
  reviewRounds: number;
  reviewFindings: number;
  escalated: boolean;
  merged: boolean;
  tokensInput: number | null;
  tokensOutput: number | null;
  costUsd: number | null;
}

export function summarizeTasks(events: HarnessEvent[]): TaskSummary[] {
  const byTask = new Map<string, HarnessEvent[]>();
  for (const e of events) {
    const list = byTask.get(e.task) ?? [];
    list.push(e);
    byTask.set(e.task, list);
  }

  const summaries: TaskSummary[] = [];
  for (const [task, list] of [...byTask.entries()].sort()) {
    const sorted = [...list].sort((a, b) => a.ts.localeCompare(b.ts));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    if (first === undefined || last === undefined) continue;

    const verifyEvents = sorted.filter((e) => e.event === "verify");
    const reviewEvents = sorted.filter((e) => e.event === "review_round");
    const tokenEvent = [...sorted]
      .reverse()
      .find((e) => e.tokens !== undefined || e.cost_usd !== undefined);

    summaries.push({
      task,
      firstEventAt: first.ts,
      lastEventAt: last.ts,
      durationMs: Date.parse(last.ts) - Date.parse(first.ts),
      verifyRuns: verifyEvents.length,
      verifyPasses: verifyEvents.filter((e) => e.result === "pass").length,
      verifyFails: verifyEvents.filter((e) => e.result === "fail").length,
      firstPassVerify:
        verifyEvents.length === 0
          ? null
          : verifyEvents[0]?.result === "pass",
      reviewRounds: reviewEvents.reduce(
        (max, e) => Math.max(max, e.round ?? 0),
        0,
      ),
      reviewFindings: reviewEvents.reduce(
        (acc, e) => acc + (e.findings ?? 0),
        0,
      ),
      escalated: sorted.some((e) => e.event === "escalated"),
      merged: sorted.some((e) => e.event === "merged"),
      tokensInput: tokenEvent?.tokens?.input ?? null,
      tokensOutput: tokenEvent?.tokens?.output ?? null,
      costUsd: tokenEvent?.cost_usd ?? null,
    });
  }
  return summaries;
}

function fmtMs(ms: number): string {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60_000).toFixed(1)}m`;
}

function fmtBool3(value: boolean | null): string {
  if (value === null) return "—";
  return value ? "yes" : "no";
}

export function formatTable(summaries: TaskSummary[]): string {
  const header =
    "| task | duration | verify (pass/fail) | first-pass | review rounds | findings | escalated | merged | tokens (in/out) | cost |";
  const divider = "|---|---|---|---|---|---|---|---|---|---|";
  const rows = summaries.map((s) => {
    const tokens =
      s.tokensInput === null && s.tokensOutput === null
        ? "—"
        : `${s.tokensInput ?? "?"}/${s.tokensOutput ?? "?"}`;
    const cost = s.costUsd === null ? "—" : `$${s.costUsd.toFixed(4)}`;
    return `| ${s.task} | ${fmtMs(s.durationMs)} | ${s.verifyPasses}/${s.verifyFails} | ${fmtBool3(s.firstPassVerify)} | ${s.reviewRounds} | ${s.reviewFindings} | ${s.escalated ? "YES" : "no"} | ${s.merged ? "yes" : "no"} | ${tokens} | ${cost} |`;
  });
  return [header, divider, ...rows].join("\n");
}

export function formatAggregate(summaries: TaskSummary[]): string {
  const total = summaries.length;
  if (total === 0) return "no events recorded yet.";
  const merged = summaries.filter((s) => s.merged).length;
  const firstPass = summaries.filter((s) => s.firstPassVerify === true).length;
  const verified = summaries.filter((s) => s.firstPassVerify !== null).length;
  const escalated = summaries.filter((s) => s.escalated).length;
  const totalCost = summaries.reduce((acc, s) => acc + (s.costUsd ?? 0), 0);
  const lines = [
    `tasks tracked: ${total}`,
    `merged: ${merged}/${total}`,
    `first-pass verify rate: ${verified === 0 ? "—" : `${firstPass}/${verified}`}`,
    `escalated: ${escalated}/${total}`,
    `total recorded cost: ${totalCost === 0 ? "— (no cost data recorded)" : `$${totalCost.toFixed(4)}`}`,
  ];
  return lines.join("\n");
}

export function main(argv: string[]): number {
  let file = DEFAULT_EVENTS_PATH;
  const fileFlagIndex = argv.indexOf("--file");
  if (fileFlagIndex !== -1) {
    const value = argv[fileFlagIndex + 1];
    if (value === undefined) {
      throw new Error("--file requires a path");
    }
    file = value;
  }
  const events = readEvents(file);
  const summaries = summarizeTasks(events);
  console.log(formatTable(summaries));
  console.log("\n" + formatAggregate(summaries));
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    console.error(
      `metrics:summary: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(2);
  }
}
