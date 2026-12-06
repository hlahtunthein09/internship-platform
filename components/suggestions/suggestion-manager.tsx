"use client";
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
  return <div className="space-y-4"><p>{t("adminNotice")}</p><label>{t("status")} <select disabled={busy} value={status} onChange={e => void load(e.target.value)}>{["pending", "approved", "rejected"].map(s => <option key={s} value={s}>{t(`statuses.${s}`)}</option>)}</select></label>
    <button disabled={busy} onClick={() => void load(status)} className="border p-2">{t("refresh")}</button><p>{t("bounded")}</p>
    {message && <p role="status">{message}</p>}{!items.length && <p>{t("empty")}</p>}
    {items.map(item => <ReviewCard key={`${generation}-${item.id}`} item={item} onResolved={() => setItems(current => current.filter(row => row.id !== item.id))} />)}
  </div>;
}
