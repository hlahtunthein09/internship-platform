"use client";
import { Button } from "@/components/ui/button";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import "@/components/remaining-screens/community.css";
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
  return <ScreenPanel role="region" aria-labelledby="readiness-title"><h2 id="readiness-title" className="workflow-card-title">{labels.title}</h2>
    <p className="workflow-note">{labels.notice}</p><p className="text-sm text-muted-foreground">{labels.guidance}</p>
    <p role="status">{snapshot.status === "ready" ? labels.progress.replace("{count}", String(snapshot.completed.length)).replace("{total}", String(CHECKLIST_IDS.length)) : labels.storage[snapshot.status]}</p>
    {snapshot.status === "ready" && <progress aria-labelledby="readiness-title" value={snapshot.completed.length} max={CHECKLIST_IDS.length} className="ux06-progress" />}
    <fieldset disabled={snapshot.status !== "ready"} className="community-checklist"><legend className="sr-only">{labels.title}</legend>
      {CHECKLIST_IDS.map(id => <label className="community-checklist-item" key={id}><input type="checkbox" checked={snapshot.completed.includes(id)} onChange={() => store.toggle(id)} /> {labels.items[id]}</label>)}
    </fieldset><Button variant="outline" disabled={snapshot.status === "loading"} className="justify-self-start" onClick={() => store.reset()}>{labels.reset}</Button>
  </ScreenPanel>;
}
