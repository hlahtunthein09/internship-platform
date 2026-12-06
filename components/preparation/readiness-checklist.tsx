"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CHECKLIST_IDS, CHECKLIST_KEY, CHECKLIST_LOADING, createChecklistStore } from "@/lib/features/preparation/checklist";
interface ChecklistLabels {
  title: string; notice: string; guidance: string; progress: string; reset: string;
  storage: Record<string, string>; items: Record<string, string>;
}
// Server-localized labels also let the checklist render safely in the app's
// provider-free outer loading fallback. Storage/business logic is UI-independent.
export function ReadinessChecklist({ labels }: { labels: ChecklistLabels }) {
  const [store] = useState(() => createChecklistStore(() => window.localStorage));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, () => CHECKLIST_LOADING);
  useEffect(() => {
    const update = (event: StorageEvent) => { if (event.key === CHECKLIST_KEY || event.key === null) store.refresh(); };
    window.addEventListener("storage", update); return () => window.removeEventListener("storage", update);
  }, [store]);
  return <section className="border rounded p-4 space-y-3" aria-labelledby="readiness-title"><h2 id="readiness-title" className="text-xl font-semibold">{labels.title}</h2>
    <p>{labels.notice}</p><p>{labels.guidance}</p>
    <p role="status">{snapshot.status === "ready" ? labels.progress.replace("{count}", String(snapshot.completed.length)).replace("{total}", String(CHECKLIST_IDS.length)) : labels.storage[snapshot.status]}</p>
    <fieldset disabled={snapshot.status !== "ready"} className="space-y-2"><legend className="sr-only">{labels.title}</legend>
      {CHECKLIST_IDS.map(id => <label className="block" key={id}><input type="checkbox" checked={snapshot.completed.includes(id)} onChange={() => store.toggle(id)} /> {labels.items[id]}</label>)}
    </fieldset><button disabled={snapshot.status === "loading"} className="border rounded p-2" onClick={() => store.reset()}>{labels.reset}</button>
  </section>;
}
