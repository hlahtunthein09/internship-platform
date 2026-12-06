// Only canonical completion IDs are stored: no account IDs, free text or server writes.
export const CHECKLIST_KEY = "internship-platform:preparation:readiness:v1";
export const CHECKLIST_IDS = ["requirements", "resume", "portfolio", "companyResearch", "interview", "documents", "supportPlan"] as const;
type ItemId = typeof CHECKLIST_IDS[number];
interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void; }
export interface ChecklistSnapshot { status: "loading" | "ready" | "invalid" | "unavailable"; completed: readonly ItemId[]; }
export const CHECKLIST_LOADING: ChecklistSnapshot = { status: "loading", completed: [] };
const INVALID: ChecklistSnapshot = { status: "invalid", completed: [] };
const UNAVAILABLE: ChecklistSnapshot = { status: "unavailable", completed: [] };
function decode(raw: string | null): ChecklistSnapshot {
  if (raw === null) return { status: "ready", completed: [] };
  try {
    const value = JSON.parse(raw);
    if (!value || value.version !== 1 || !Array.isArray(value.completed) ||
      !value.completed.every((id: unknown) => typeof id === "string" && CHECKLIST_IDS.includes(id as ItemId))) return INVALID;
    return { status: "ready", completed: CHECKLIST_IDS.filter(id => value.completed.includes(id)) };
  } catch { return INVALID; }
}
export function createChecklistStore(storage: () => StorageLike) {
  let cachedRaw: string | null | undefined, snapshot = CHECKLIST_LOADING, writeFailed = false;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach(listener => listener());
  const getSnapshot = (): ChecklistSnapshot => {
    if (writeFailed) return UNAVAILABLE;
    try {
      const raw = storage().getItem(CHECKLIST_KEY);
      if (raw !== cachedRaw || snapshot.status === "unavailable") { cachedRaw = raw; snapshot = decode(raw); }
      return snapshot;
    } catch { snapshot = UNAVAILABLE; return snapshot; }
  };
  const refresh = () => { cachedRaw = undefined; writeFailed = false; emit(); };
  return {
    getSnapshot, refresh,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    toggle: (id: string) => {
      const current = getSnapshot();
      if (current.status !== "ready" || !CHECKLIST_IDS.includes(id as ItemId)) return false;
      const completed = CHECKLIST_IDS.filter(item => item === id ? !current.completed.includes(item) : current.completed.includes(item));
      try { storage().setItem(CHECKLIST_KEY, JSON.stringify({ version: 1, completed })); refresh(); return true; }
      catch { writeFailed = true; emit(); return false; }
    },
    reset: () => {
      try { storage().removeItem(CHECKLIST_KEY); refresh(); return true; }
      catch { writeFailed = true; emit(); return false; }
    },
  };
}
