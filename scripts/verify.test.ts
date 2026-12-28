import { describe, expect, it } from "vitest";
import { parseArgs, summarize, type StepResult } from "./verify.ts";

function step(name: string, exitCode: number, durationMs = 100): StepResult {
  return { name, command: `fake ${name}`, exitCode, durationMs };
}

describe("summarize", () => {
  it("passes when every step exits 0", () => {
    const s = summarize([step("lint", 0), step("typecheck", 0), step("test", 0)]);
    expect(s.passed).toBe(true);
    expect(s.failedSteps).toEqual([]);
    expect(s.totalDurationMs).toBe(300);
  });

  it("fails and names every failed step", () => {
    const s = summarize([step("lint", 1), step("typecheck", 0), step("test", 2)]);
    expect(s.passed).toBe(false);
    expect(s.failedSteps).toEqual(["lint", "test"]);
  });

  it("treats a single failure as overall failure", () => {
    expect(summarize([step("test", 1)]).passed).toBe(false);
  });
});

describe("parseArgs", () => {
  it("parses --task and --actor", () => {
    expect(parseArgs(["--task", "T-001", "--actor", "reviewer"])).toEqual({
      task: "T-001",
      actor: "reviewer",
    });
  });

  it("defaults actor to agent and allows missing task", () => {
    expect(parseArgs([])).toEqual({ actor: "agent" });
  });

  it("rejects unknown arguments and invalid actors", () => {
    expect(() => parseArgs(["--nope"])).toThrow(/unknown/);
    expect(() => parseArgs(["--actor", "robot"])).toThrow(/--actor/);
    expect(() => parseArgs(["--task"])).toThrow(/unknown or incomplete/);
  });
});
