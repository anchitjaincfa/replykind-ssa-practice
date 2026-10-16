import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eraseDraft, initializeExpiry, loadDraft, saveDraft, STORAGE_KEYS } from "../../src/state/store";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

const WEEK = 7 * 24 * 60 * 60 * 1000;

beforeEach(() => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", new MemoryStorage());
});

afterEach(() => vi.unstubAllGlobals());

describe("practice draft store", () => {
  it("round-trips a structured draft", () => {
    saveDraft({ role: "recipient", actions: ["reconsideration"] });
    expect(loadDraft()).toEqual({ role: "recipient", actions: ["reconsideration"] });
  });

  it("returns null for malformed storage rather than crashing", () => {
    localStorage.setItem(STORAGE_KEYS.draft, "{not json");
    expect(loadDraft()).toBeNull();
  });

  it("erases both the draft and its retention clock", () => {
    localStorage.setItem(STORAGE_KEYS.opened, "100");
    saveDraft({ step: 2 });
    eraseDraft();
    expect(localStorage.getItem(STORAGE_KEYS.opened)).toBeNull();
    expect(loadDraft()).toBeNull();
  });

  it("starts a seven-day retention window", () => {
    const now = 1_800_000_000_000;
    expect(initializeExpiry(now)).toBe(now + WEEK);
    expect(localStorage.getItem(STORAGE_KEYS.opened)).toBe(String(now));
  });

  it("preserves a draft strictly within the retention window", () => {
    const opened = 1_800_000_000_000;
    localStorage.setItem(STORAGE_KEYS.opened, String(opened));
    saveDraft({ keep: true });
    expect(initializeExpiry(opened + WEEK - 1)).toBe(opened + WEEK);
    expect(loadDraft()).toEqual({ keep: true });
  });

  it.each([
    ["malformed", "not-a-number", 1_800_000_000_000],
    ["zero", "0", 1_800_000_000_000],
    ["exactly seven days old", String(1_800_000_000_000), 1_800_000_000_000 + WEEK],
    ["in the future", String(1_800_000_000_001), 1_800_000_000_000],
  ])("clears a %s retention clock", (_case, opened, now) => {
    localStorage.setItem(STORAGE_KEYS.opened, opened);
    saveDraft({ stale: true });
    expect(initializeExpiry(now)).toBe(now + WEEK);
    expect(loadDraft()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.opened)).toBe(String(now));
  });
});
