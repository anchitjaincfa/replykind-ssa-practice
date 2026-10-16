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
    saveDraft({ role: "recipient", actions: ["evidence"] });
    expect(loadDraft()).toEqual({ role: "recipient", actions: ["evidence"] });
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

  it("preserves a draft within the retention window", () => {
    const opened = 1_800_000_000_000;
    localStorage.setItem(STORAGE_KEYS.opened, String(opened));
    saveDraft({ keep: true });
    expect(initializeExpiry(opened + WEEK - 1)).toBe(opened + WEEK);
    expect(loadDraft()).toEqual({ keep: true });
  });

  it.each(["not-a-number", "0"])("clears stale or invalid sessions (%s)", (opened) => {
    const now = 1_800_000_000_000;
    localStorage.setItem(STORAGE_KEYS.opened, opened);
    saveDraft({ stale: true });
    expect(initializeExpiry(now)).toBe(now + WEEK);
    expect(loadDraft()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.opened)).toBe(String(now));
  });
});
