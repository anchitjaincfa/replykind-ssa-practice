import { describe, expect, it } from "vitest";
import { SYNTHETIC_NOTICE } from "../../src/data/fixtures";
import { OFFICIAL_SOURCES } from "../../src/data/sources";

describe("synthetic fixture", () => {
  it("is explicit, coherent, and non-identifying", () => {
    expect(`${SYNTHETIC_NOTICE.title} ${SYNTHETIC_NOTICE.summary}`).toMatch(/synthetic/i);
    expect(SYNTHETIC_NOTICE.id).toMatch(/^RK-/);
    expect(SYNTHETIC_NOTICE.program).toBe("Title II");
    expect(SYNTHETIC_NOTICE.confidence).toBeGreaterThanOrEqual(0);
    expect(SYNTHETIC_NOTICE.confidence).toBeLessThanOrEqual(1);
    expect(SYNTHETIC_NOTICE.overpaymentAmount).toBeGreaterThan(0);
    expect(SYNTHETIC_NOTICE.explanationChoices.length).toBeGreaterThanOrEqual(3);
    expect(SYNTHETIC_NOTICE.explanationChoices.every((choice) => choice.trim().length > 20)).toBe(true);
    expect(JSON.stringify(SYNTHETIC_NOTICE)).not.toMatch(/\b\d{3}-\d{2}-\d{4}\b/);
  });
});

describe("official sources", () => {
  it("uses unique, HTTPS-only SSA destinations", () => {
    expect(OFFICIAL_SOURCES.length).toBeGreaterThanOrEqual(3);
    const hrefs = OFFICIAL_SOURCES.map(({ href }) => href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const source of OFFICIAL_SOURCES) {
      const url = new URL(source.href);
      expect(url.protocol).toBe("https:");
      expect(url.hostname === "ssa.gov" || url.hostname.endsWith(".ssa.gov")).toBe(true);
      expect(source.label.trim()).not.toBe("");
      expect(source.purpose.trim()).not.toBe("");
    }
  });
});
