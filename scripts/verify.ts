/**
 * Verification gate: runs lint, typecheck and tests; reports PASS/FAIL.
 *
 * Honesty rules:
 * - Child output is inherited — failures are never hidden or summarized away.
 * - Exit code is 1 if ANY step fails.
 * - The verify event is emitted by THIS script (not claimed by an agent).
 *
 * Usage: npm run verify -- --task T-001 [--actor agent|reviewer|human|script]
 */
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { appendEvent, type Actor, ACTORS } from "./lib/events.ts";

export interface StepResult {
  name: string;
  command: string;
  exitCode: number;
  durationMs: number;
}

export interface VerifySummary {
  passed: boolean;
  failedSteps: string[];
  totalDurationMs: number;
}

const STEPS: ReadonlyArray<{ name: string; command: string[] }> = [
  { name: "lint", command: ["npm", "run", "lint", "--silent"] },
  { name: "typecheck", command: ["npm", "run", "typecheck", "--silent"] },
  { name: "test", command: ["npm", "run", "test", "--silent"] },
];

/** Pure aggregation — unit-tested separately from process execution. */
export function summarize(results: StepResult[]): VerifySummary {
  const failedSteps = results
    .filter((r) => r.exitCode !== 0)
    .map((r) => r.name);
  return {
    passed: failedSteps.length === 0,
    failedSteps,
    totalDurationMs: results.reduce((acc, r) => acc + r.durationMs, 0),
  };
}

function runStep(name: string, command: string[]): StepResult {
  const started = Date.now();
  const [bin, ...args] = command;
  if (bin === undefined) {
    throw new Error(`empty command for step ${name}`);
  }
  console.log(`\n=== verify: ${name} (${command.join(" ")}) ===`);
  // stdio "inherit": the child writes directly to our stdout/stderr.
  // Failed output stays fully visible — nothing is captured or filtered.
  const child = spawnSync(bin, args, { stdio: "inherit", shell: false });
  if (child.error) {
    throw child.error;
  }
  return {
    name,
    command: command.join(" "),
    exitCode: child.status ?? 1,
    durationMs: Date.now() - started,
  };
}

export function parseArgs(argv: string[]): { task?: string; actor: Actor } {
  let task: string | undefined;
  let actor: Actor = "agent";
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--task" && next !== undefined) {
      task = next;
      i += 1;
    } else if (arg === "--actor" && next !== undefined) {
      if (!(ACTORS as readonly string[]).includes(next)) {
        throw new Error(`--actor must be one of: ${ACTORS.join(", ")}`);
      }
      actor = next as Actor;
      i += 1;
    } else {
      throw new Error(`unknown or incomplete argument: ${arg ?? ""}`);
    }
  }
  return task === undefined ? { actor } : { task, actor };
}

export function main(argv: string[]): number {
  const { task, actor } = parseArgs(argv);

  const results: StepResult[] = [];
  for (const step of STEPS) {
    results.push(runStep(step.name, step.command));
  }
  const summary = summarize(results);

  console.log("\n=== verify summary ===");
  for (const r of results) {
    const mark = r.exitCode === 0 ? "PASS" : "FAIL";
    console.log(`${mark}  ${r.name}  (exit ${r.exitCode}, ${r.durationMs}ms)`);
  }
  console.log(
    `OVERALL: ${summary.passed ? "PASS" : `FAIL (failed: ${summary.failedSteps.join(", ")})`}  total ${summary.totalDurationMs}ms`,
  );

  if (task !== undefined) {
    appendEvent({
      task,
      event: "verify",
      actor,
      stage: "verify",
      result: summary.passed ? "pass" : "fail",
      duration_ms: summary.totalDurationMs,
      details: {
        steps: results.map((r) => ({
          name: r.name,
          exitCode: r.exitCode,
          durationMs: r.durationMs,
        })),
      },
    });
    console.log(`event recorded: verify ${summary.passed ? "pass" : "fail"} (task ${task}, actor ${actor})`);
  } else {
    console.log("note: no --task given; result NOT recorded in metrics log.");
  }

  return summary.passed ? 0 : 1;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    console.error(
      `verify: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(2);
  }
}
