"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { ManagedOpportunity } from "@/lib/features/opportunities/dto";
import type { ModerationInput } from "@/lib/features/contributions/schemas";
import { OpportunityApiError, readOwnOpportunities, readOpportunityQueue, decideOpportunity } from "@/lib/features/opportunities/client";
import { OpportunityCard } from "./opportunity-card";

export function OpportunityManager({ initialItems, admin = false }: { initialItems: ManagedOpportunity[]; admin?: boolean }) {
  const t = useTranslations("opportunities"), common = useTranslations("contributions");
  const [items, setItems] = useState(initialItems), [status, setStatus] = useState("pending"), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  async function refresh(filter = status) { setItems((await (admin ? readOpportunityQueue(filter) : readOwnOpportunities())).items); }
  async function run(fn: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await fn(); }
    catch (error) { const code = error instanceof OpportunityApiError ? error.code : "UNAVAILABLE"; setMessage(common.has(`errors.${code}`) ? common(`errors.${code}`) : common("uncertain")); }
    finally { setBusy(false); }
  }
  async function decide(item: ManagedOpportunity, action: ModerationInput["action"]) {
    await decideOpportunity(item.id, { action, expectedStatus: item.status as ModerationInput["expectedStatus"], expectedVersion: item.contentVersion });
    await refresh(); setMessage(common("saved"));
  }
  return <div className="space-y-4">
    <p>{t("boundedList")}</p>
    {admin && <><p>{t("reviewNotice")}</p><label>{common("status")} <select disabled={busy} value={status} onChange={event => {
      const value = event.target.value; setStatus(value); void run(() => refresh(value));
    }} className="border p-2">{["pending", "approved", "rejected", "hidden"].map(s => <option key={s} value={s}>{common(`statuses.${s}`)}</option>)}</select></label></>}
    <button disabled={busy} className="border rounded p-2" onClick={() => void run(() => refresh())}>{common("refresh")}</button>
    {message && <p role="status">{message}</p>}
    {!items.length && <p>{t("empty")}</p>}
    {items.map(item => <section key={item.id} className="space-y-2">
      <p>{common("status")}: <strong>{common(`statuses.${item.status}`)}</strong></p>
      <OpportunityCard item={item} />
      {admin && <div className="flex gap-3">{(item.status === "pending" ? ["approve", "reject"] as const : item.status === "approved" ? ["hide"] as const : []).map(action =>
        <button key={action} disabled={busy} className="border rounded px-3 py-1" onClick={() => void run(() => decide(item, action))}>{common(`actions.${action}`)}</button>)}</div>}
    </section>)}
  </div>;
}
