import { describe, expect, it } from "vitest";
import { MAX_INPUT_LENGTH, slugify } from "./slugify.ts";

describe("slugify", () => {
  it("AC-1: converts a simple phrase", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("AC-2: collapses separator runs and strips edge hyphens", () => {
    expect(slugify("  --Hello, World!!  ")).toBe("hello-world");
    expect(slugify("a - b _ c")).toBe("a-b-c");
    expect(slugify("---")).toBe("");
  });

  it("AC-3: transliterates accented characters to ASCII", () => {
    expect(slugify("Crème brûlée")).toBe("creme-brulee");
    expect(slugify("Zürich")).toBe("zurich");
  });

  it("AC-4: returns empty string for empty or symbol-only input", () => {
    expect(slugify("")).toBe("");
    expect(slugify("!!!")).toBe("");
    expect(slugify("   ")).toBe("");
  });

  it("AC-5: throws TypeError for non-string input", () => {
    for (const bad of [42, null, undefined, {}, [], true]) {
      expect(() => slugify(bad as unknown as string)).toThrow(TypeError);
    }
    expect(() => slugify(null as unknown as string)).toThrow(/null/);
  });

  it("leaves already-valid slugs unchanged", () => {
    expect(slugify("already-a-slug-123")).toBe("already-a-slug-123");
  });

  it("preserves digits and folds uppercase", () => {
    expect(slugify("NIFTY 50 Index 2026")).toBe("nifty-50-index-2026");
  });

  it("documents non-Latin script behavior: stripped to empty", () => {
    expect(slugify("日本語")).toBe("");
    expect(slugify("Привет")).toBe("");
    expect(slugify("CAFÉ 日本")).toBe("cafe");
  });

  it("throws RangeError for input exceeding MAX_INPUT_LENGTH", () => {
    expect(() => slugify("a".repeat(MAX_INPUT_LENGTH))).not.toThrow();
    expect(() => slugify("a".repeat(MAX_INPUT_LENGTH + 1))).toThrow(RangeError);
  });
});
