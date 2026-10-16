import { describe, expect, it } from "vitest";
import { getDeadlineState } from "../../src/engine/deadlines";

describe("getDeadlineState", () => {
  const noon = new Date(2026, 9, 16, 12, 0, 0);

  it("does not classify an unconfirmed extracted date", () => {
    expect(getDeadlineState("2026-10-17", false, noon)).toBe("unconfirmed");
  });

  it.each([
    ["2026-10-17", "upcoming"],
    ["2026-10-16", "due-today"],
    ["2026-10-15", "late"],
  ] as const)("classifies %s as %s at the local calendar boundary", (date, state) => {
    expect(getDeadlineState(date, true, noon)).toBe(state);
  });

  it.each(["", "10/16/2026", "2026-2-03", "2026-02-30", "2025-02-29", "2026-13-01"])(
    "rejects invalid or non-ISO date %j",
    (date) => expect(getDeadlineState(date, true, noon)).toBe("invalid"),
  );

  it("accepts a real leap day", () => {
    expect(getDeadlineState("2024-02-29", true, new Date(2024, 1, 28, 12))).toBe("upcoming");
  });
});
