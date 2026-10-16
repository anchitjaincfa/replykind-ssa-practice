import { describe, expect, it } from "vitest";
import { buildDeadlineICS } from "../../src/lib/ics";

describe("buildDeadlineICS", () => {
  it("builds a deterministic CRLF-delimited, practice-labelled all-day event", () => {
    const calendar = buildDeadlineICS("2026-12-07");
    expect(calendar).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(calendar).toContain("DTSTAMP:20260101T000000Z\r\n");
    expect(calendar).toContain("DTSTART;VALUE=DATE:20261207\r\n");
    expect(calendar).toContain("DTEND;VALUE=DATE:20261208\r\n");
    expect(calendar).toContain("SUMMARY:Review estimated SSA response window (practice)");
    expect(calendar).toContain("DESCRIPTION:Practice estimate only. Confirm timing directly with SSA.");
    expect(calendar).toMatch(/\r\nEND:VCALENDAR$/);
    expect(calendar.replaceAll("\r\n", "")).not.toContain("\n");
  });

  it("increments month and year boundaries for the exclusive end date", () => {
    expect(buildDeadlineICS("2026-12-31")).toContain("DTEND;VALUE=DATE:20270101");
    expect(buildDeadlineICS("2024-02-29")).toContain("DTEND;VALUE=DATE:20240301");
  });

  it.each(["", "2026-02-30", "12/07/2026"])("rejects an invalid deadline %j", (deadline) => {
    expect(() => buildDeadlineICS(deadline)).toThrow();
  });
});
