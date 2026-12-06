"use client";
import { Button } from "@/components/ui/button";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { readSuggestionQueue } from "@/lib/features/suggestions/client";
import type { ReviewSuggestion } from "@/lib/features/suggestions/dto";
import { ReviewCard } from "./review-card";
export function SuggestionManager({ initialItems }: { initialItems: ReviewSuggestion[] }) {
  const t = useTranslations("suggestions"), [items, setItems] = useState(initialItems), [status, setStatus] = useState("pending"), [generation, setGeneration] = useState(0), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  async function load(value: string) {
    setBusy(true); setMessage("");
    try { setItems((await readSuggestionQueue(value)).items); setStatus(value); setGeneration(v => v + 1); }
    catch { setMessage(t("errors.UNAVAILABLE")); } finally { setBusy(false); }
  }
  return <div className="moderation-workflow workflow-list"><ScreenPanel className="workflow-note">{t("adminNotice")}</ScreenPanel><label>{t("status")} <select disabled={busy} value={status} onChange={e => void load(e.target.value)}>{["pending", "approved", "rejected"].map(s => <option key={s} value={s}>{t(`statuses.${s}`)}</option>)}</select></label>
    <Button disabled={busy} onClick={() => void load(status)} variant="outline">{t("refresh")}</Button><p className="workflow-meta">{t("bounded")}</p>
    {message && <p className="workflow-note" role="status">{message}</p>}{!items.length && <ScreenPanel className="workflow-empty">{t("empty")}</ScreenPanel>}
    {items.map(item => <ReviewCard key={`${generation}-${item.id}`} item={item} onResolved={() => setItems(current => current.filter(row => row.id !== item.id))} />)}
  </div>;
}
