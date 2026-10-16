export const STORAGE_KEYS={opened:"replykind:first-opened",draft:"replykind:practice-draft"} as const;
const WEEK=7*24*60*60*1000;
export function saveDraft(value: unknown) { if (typeof window==="undefined") return false; try { localStorage.setItem(STORAGE_KEYS.draft,JSON.stringify(value)); return true; } catch { return false; } }
export function loadDraft<T>(): T|null { if (typeof window==="undefined") return null; try { const raw=localStorage.getItem(STORAGE_KEYS.draft); return raw?JSON.parse(raw) as T:null; } catch { return null; } }
export function eraseDraft() { if (typeof window==="undefined") return false; try { localStorage.removeItem(STORAGE_KEYS.opened); localStorage.removeItem(STORAGE_KEYS.draft); return true; } catch { return false; } }
export function initializeExpiry(now=Date.now()) { if (typeof window==="undefined") return now+WEEK; try { const opened=Number(localStorage.getItem(STORAGE_KEYS.opened)); if (!opened||!Number.isFinite(opened)||opened>now||now-opened>=WEEK) { eraseDraft(); localStorage.setItem(STORAGE_KEYS.opened,String(now)); return now+WEEK; } return opened+WEEK; } catch { return now+WEEK; } }
