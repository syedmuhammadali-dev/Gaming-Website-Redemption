import { describe, expect, it } from "vitest";
import { pickOutcome } from "./spin";

const outcomes = [{ label: "a", points: 10, weight: 1 }, { label: "b", points: 0, weight: 3 }];

describe("pickOutcome", () => {
  it("maps rolls onto weights", () => {
    expect(pickOutcome(outcomes, () => 0).label).toBe("a");
    expect(pickOutcome(outcomes, () => 1).label).toBe("b");
    expect(pickOutcome(outcomes, () => 3).label).toBe("b");
  });
  it("skips zero-weight outcomes", () => {
    expect(pickOutcome([{ label: "never", points: 100, weight: 0 }, { label: "always", points: 1, weight: 5 }], () => 0).label).toBe("always");
  });
  it("rejects empty or zero-weight configuration", () => {
    expect(() => pickOutcome([])).toThrow();
    expect(() => pickOutcome([{ label: "x", points: 1, weight: 0 }])).toThrow();
  });
  it("never produces an outcome outside the configured list", () => {
    for (let i = 0; i < 200; i++) expect(["a", "b"]).toContain(pickOutcome(outcomes).label);
  });
});
