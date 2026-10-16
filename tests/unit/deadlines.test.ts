import { describe, expect, it } from "vitest";
import { calculateResponseWindows, getDeadlineState } from "../../src/engine/deadlines";

describe("calculateResponseWindows", () => {
  it("derives conservative 30- and 60-day estimates from the notice date", () => {
    expect(calculateResponseWindows("2026-10-08")).toEqual({
      protection: "2026-11-07",
      appeal: "2026-12-07",
    });
  });

  it("crosses leap-day and year boundaries correctly", () => {
    expect(calculateResponseWindows("2024-02-01")).toEqual({ protection: "2024-03-02", appeal: "2024-04-01" });
    expect(calculateResponseWindows("2026-12-15")).toEqual({ protection: "2027-01-14", appeal: "2027-02-13" });
  });

  it.each(["", "10/08/2026", "2026-2-03", "2026-02-30", "2025-02-29", "2026-13-01"])(
    "rejects invalid or non-ISO notice date %j",
    (date) => expect(calculateResponseWindows(date)).toBeNull(),
  );
});

describe("getDeadlineState", () => {
  const noon = new Date(2026, 9, 16, 12, 0, 0);

  it("does not classify an unconfirmed estimated date", () => {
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
