import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  appendEvent,
  EventValidationError,
  readEvents,
  validateEvent,
} from "./events.ts";

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "harness-events-"));
  file = join(dir, "events.jsonl");
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("appendEvent + readEvents", () => {
  it("round-trips a valid event", () => {
    appendEvent(
      { task: "T-001", event: "task_created", actor: "human" },
      file,
    );
    const events = readEvents(file);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      v: 1,
      task: "T-001",
      event: "task_created",
      actor: "human",
    });
    expect(typeof events[0]?.ts).toBe("string");
  });

  it("appends multiple events in order", () => {
    appendEvent({ task: "T-001", event: "task_created", actor: "human" }, file);
    appendEvent(
      {
        task: "T-001",
        event: "verify",
        actor: "agent",
        result: "pass",
        duration_ms: 1200,
      },
      file,
    );
    const events = readEvents(file);
    expect(events.map((e) => e.event)).toEqual(["task_created", "verify"]);
  });

  it("returns an empty array when the file does not exist", () => {
    expect(readEvents(join(dir, "missing.jsonl"))).toEqual([]);
  });
});

describe("validateEvent", () => {
  const base = {
    v: 1,
    ts: "2026-12-26T10:00:00.000Z",
    task: "T-001",
    event: "verify",
    actor: "agent",
  };

  it("accepts a minimal valid event", () => {
    expect(validateEvent(base).task).toBe("T-001");
  });

  it("rejects unknown fields (schema honesty)", () => {
    expect(() => validateEvent({ ...base, surprise: true })).toThrow(
      EventValidationError,
    );
  });

  it("rejects a bad schema version", () => {
    expect(() => validateEvent({ ...base, v: 2 })).toThrow(/v must be 1/);
  });

  it("rejects an unparseable timestamp", () => {
    expect(() => validateEvent({ ...base, ts: "not-a-date" })).toThrow(/ts/);
  });

  it("rejects invalid task ids", () => {
    for (const task of ["", "has space", "slash/inside", "-leading"]) {
      expect(() => validateEvent({ ...base, task })).toThrow(/task/);
    }
  });

  it("rejects unknown event types and actors", () => {
    expect(() => validateEvent({ ...base, event: "teleported" })).toThrow(
      /event must be one of/,
    );
    expect(() => validateEvent({ ...base, actor: "robot" })).toThrow(/actor/);
  });

  it("rejects bad result/round/findings values", () => {
    expect(() => validateEvent({ ...base, result: "maybe" })).toThrow(/result/);
    expect(() => validateEvent({ ...base, round: 0 })).toThrow(/round/);
    expect(() => validateEvent({ ...base, findings: -1 })).toThrow(/findings/);
    expect(() => validateEvent({ ...base, duration_ms: -5 })).toThrow(
      /duration_ms/,
    );
  });
});

describe("readEvents integrity", () => {
  it("throws with the line number on malformed JSON", () => {
    const validFirstLine =
      '{"v":1,"ts":"2026-12-26T10:00:00Z","task":"T-1","event":"verify","actor":"agent"}';
    writeFileSync(file, `${validFirstLine}\nnot json\n`, "utf8");
    expect(() => readEvents(file)).toThrow(/2: invalid JSON/);
  });

  it("throws with the line number on schema-invalid JSON", () => {
    writeFileSync(
      file,
      '{"v":1,"ts":"2026-12-26T10:00:00Z","task":"T-1","event":"verify","actor":"agent"}\n{"v":9}\n',
      "utf8",
    );
    expect(() => readEvents(file)).toThrow(/2:/);
  });
});
