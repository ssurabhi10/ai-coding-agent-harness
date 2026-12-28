import { describe, expect, it } from "vitest";
import type { HarnessEvent } from "./lib/events.ts";
import {
  formatAggregate,
  formatTable,
  summarizeTasks,
} from "./metrics-summary.ts";

function ev(partial: Partial<HarnessEvent> & { task: string }): HarnessEvent {
  return {
    v: 1,
    ts: "2026-12-26T10:00:00.000Z",
    event: "task_created",
    actor: "human",
    ...partial,
  };
}

describe("summarizeTasks", () => {
  it("aggregates a full task lifecycle", () => {
    const events: HarnessEvent[] = [
      ev({ task: "T-001", ts: "2026-12-26T10:00:00.000Z" }),
      ev({
        task: "T-001",
        event: "verify",
        actor: "agent",
        result: "fail",
        ts: "2026-12-26T10:05:00.000Z",
      }),
      ev({
        task: "T-001",
        event: "verify",
        actor: "agent",
        result: "pass",
        ts: "2026-12-26T10:10:00.000Z",
      }),
      ev({
        task: "T-001",
        event: "review_round",
        actor: "reviewer",
        round: 1,
        findings: 2,
        ts: "2026-12-26T10:20:00.000Z",
      }),
      ev({
        task: "T-001",
        event: "review_round",
        actor: "reviewer",
        round: 2,
        findings: 0,
        ts: "2026-12-26T10:30:00.000Z",
      }),
      ev({
        task: "T-001",
        event: "merged",
        actor: "human",
        ts: "2026-12-26T11:00:00.000Z",
      }),
    ];
    const [s] = summarizeTasks(events);
    expect(s).toMatchObject({
      task: "T-001",
      verifyRuns: 2,
      verifyPasses: 1,
      verifyFails: 1,
      firstPassVerify: false,
      reviewRounds: 2,
      reviewFindings: 2,
      escalated: false,
      merged: true,
      tokensInput: null,
      costUsd: null,
    });
    expect(s?.durationMs).toBe(3_600_000);
  });

  it("reports nulls when a task has no verify or token data", () => {
    const [s] = summarizeTasks([ev({ task: "T-002" })]);
    expect(s?.firstPassVerify).toBeNull();
    expect(s?.verifyRuns).toBe(0);
    expect(s?.merged).toBe(false);
  });

  it("captures the latest token/cost record", () => {
    const [s] = summarizeTasks([
      ev({ task: "T-003" }),
      ev({
        task: "T-003",
        event: "tokens_recorded",
        tokens: { input: 12000, output: 3000 },
        cost_usd: 0.045,
        ts: "2026-12-26T10:30:00.000Z",
      }),
    ]);
    expect(s?.tokensInput).toBe(12000);
    expect(s?.tokensOutput).toBe(3000);
    expect(s?.costUsd).toBe(0.045);
  });

  it("keeps tasks separate and sorted", () => {
    const summaries = summarizeTasks([
      ev({ task: "T-010" }),
      ev({ task: "T-002" }),
    ]);
    expect(summaries.map((s) => s.task)).toEqual(["T-002", "T-010"]);
  });
});

describe("formatTable / formatAggregate", () => {
  it("renders a markdown table with visible nulls", () => {
    const table = formatTable(summarizeTasks([ev({ task: "T-001" })]));
    expect(table).toContain("| task |");
    expect(table).toContain("| T-001 |");
    expect(table).toContain("—");
  });

  it("reports honest aggregate numbers", () => {
    const text = formatAggregate(
      summarizeTasks([
        ev({ task: "T-001", ts: "2026-12-26T10:00:00.000Z" }),
        ev({
          task: "T-001",
          event: "verify",
          actor: "agent",
          result: "pass",
          ts: "2026-12-26T10:01:00.000Z",
        }),
        ev({
          task: "T-001",
          event: "merged",
          ts: "2026-12-26T10:02:00.000Z",
        }),
        ev({ task: "T-002" }),
      ]),
    );
    expect(text).toContain("tasks tracked: 2");
    expect(text).toContain("merged: 1/2");
    expect(text).toContain("first-pass verify rate: 1/1");
  });

  it("says so when there is nothing to report", () => {
    expect(formatAggregate([])).toMatch(/no events/);
  });
});
