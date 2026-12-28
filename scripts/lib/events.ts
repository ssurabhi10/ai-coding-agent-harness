/**
 * Append-only harness event log (metrics/events.jsonl).
 *
 * Design rules (see docs/METRICS_AND_EVALUATION.md):
 * - Events are immutable: this module can append and read, never edit.
 * - Malformed input is rejected loudly — a corrupt metric is worse than none.
 * - Unknown top-level fields are rejected so the schema stays honest.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

export const EVENT_SCHEMA_VERSION = 1;

export const ACTORS = ["human", "agent", "reviewer", "script"] as const;
export type Actor = (typeof ACTORS)[number];

export const EVENT_TYPES = [
  "task_created",
  "plan_approved",
  "implementation_started",
  "verify",
  "review_round",
  "fix_applied",
  "escalated",
  "human_approved",
  "merged",
  "tokens_recorded",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type VerifyResult = "pass" | "fail";

export interface HarnessEvent {
  v: number;
  /** ISO-8601 timestamp. */
  ts: string;
  /** Task id, e.g. "T-001". */
  task: string;
  event: EventType;
  actor: Actor;
  /** For "verify": overall result. */
  result?: VerifyResult;
  /** For "verify": which workflow stage triggered it. */
  stage?: string;
  /** For "review_round": 1-based round number. */
  round?: number;
  /** For "review_round": number of findings. */
  findings?: number;
  /** Wall-clock duration of the measured operation. */
  duration_ms?: number;
  /** Token/cost data; null means "not programmatically available". */
  tokens?: { input: number | null; output: number | null } | null;
  cost_usd?: number | null;
  /** Free-form structured details (verify step breakdown, notes). */
  details?: Record<string, unknown>;
}

const ALLOWED_KEYS = new Set([
  "v",
  "ts",
  "task",
  "event",
  "actor",
  "result",
  "stage",
  "round",
  "findings",
  "duration_ms",
  "tokens",
  "cost_usd",
  "details",
]);

const TASK_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

export class EventValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EventValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateEvent(input: unknown): HarnessEvent {
  if (!isRecord(input)) {
    throw new EventValidationError("event must be an object");
  }
  for (const key of Object.keys(input)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new EventValidationError(`unknown field: "${key}"`);
    }
  }
  const e = input as Record<string, unknown>;

  if (e.v !== EVENT_SCHEMA_VERSION) {
    throw new EventValidationError(`v must be ${EVENT_SCHEMA_VERSION}`);
  }
  if (typeof e.ts !== "string" || Number.isNaN(Date.parse(e.ts))) {
    throw new EventValidationError("ts must be a valid ISO-8601 string");
  }
  if (typeof e.task !== "string" || !TASK_ID_PATTERN.test(e.task)) {
    throw new EventValidationError(`task must match ${TASK_ID_PATTERN}`);
  }
  if (!EVENT_TYPES.includes(e.event as EventType)) {
    throw new EventValidationError(
      `event must be one of: ${EVENT_TYPES.join(", ")}`,
    );
  }
  if (!ACTORS.includes(e.actor as Actor)) {
    throw new EventValidationError(`actor must be one of: ${ACTORS.join(", ")}`);
  }
  if (e.result !== undefined && e.result !== "pass" && e.result !== "fail") {
    throw new EventValidationError('result must be "pass" or "fail"');
  }
  if (e.round !== undefined && (!Number.isInteger(e.round) || (e.round as number) < 1)) {
    throw new EventValidationError("round must be a positive integer");
  }
  if (
    e.findings !== undefined &&
    (!Number.isInteger(e.findings) || (e.findings as number) < 0)
  ) {
    throw new EventValidationError("findings must be a non-negative integer");
  }
  if (
    e.duration_ms !== undefined &&
    (typeof e.duration_ms !== "number" || e.duration_ms < 0)
  ) {
    throw new EventValidationError("duration_ms must be a non-negative number");
  }
  if (e.cost_usd !== undefined && e.cost_usd !== null && typeof e.cost_usd !== "number") {
    throw new EventValidationError("cost_usd must be a number or null");
  }
  if (e.details !== undefined && !isRecord(e.details)) {
    throw new EventValidationError("details must be an object");
  }
  // Fully validated above; the narrow Record type loses the required keys.
  return input as unknown as HarnessEvent;
}

export const DEFAULT_EVENTS_PATH = resolve("metrics/events.jsonl");

/** Append one validated event as a JSONL line. Creates the file if needed. */
export function appendEvent(
  input: Omit<HarnessEvent, "v" | "ts"> & { ts?: string },
  filePath: string = DEFAULT_EVENTS_PATH,
): HarnessEvent {
  const event = validateEvent({
    v: EVENT_SCHEMA_VERSION,
    ts: input.ts ?? new Date().toISOString(),
    ...input,
  });
  mkdirSync(dirname(filePath), { recursive: true });
  appendFileSync(filePath, JSON.stringify(event) + "\n", "utf8");
  return event;
}

/**
 * Read all events. Throws on any malformed line (with line number) —
 * a partially-parsed log would silently corrupt metrics.
 */
export function readEvents(filePath: string = DEFAULT_EVENTS_PATH): HarnessEvent[] {
  if (!existsSync(filePath)) {
    return [];
  }
  const raw = readFileSync(filePath, "utf8");
  const lines = raw.split("\n").filter((line) => line.trim() !== "");
  return lines.map((line, index) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch {
      throw new EventValidationError(
        `${filePath}:${index + 1}: invalid JSON line`,
      );
    }
    try {
      return validateEvent(parsed);
    } catch (error) {
      if (error instanceof EventValidationError) {
        throw new EventValidationError(`${filePath}:${index + 1}: ${error.message}`);
      }
      throw error;
    }
  });
}
