"use client";
import { Button } from "@/components/ui/button";
import { ScreenPanel } from "@/components/remaining-screens/screen";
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
  return <div className="moderation-workflow workflow-list">
    <p className="workflow-meta">{t("boundedList")}</p>
    {admin && <><ScreenPanel className="workflow-note">{t("reviewNotice")}</ScreenPanel><label>{common("status")} <select disabled={busy} value={status} onChange={event => {
      const value = event.target.value; setStatus(value); void run(() => refresh(value));
    }} className="border p-2">{["pending", "approved", "rejected", "hidden"].map(s => <option key={s} value={s}>{common(`statuses.${s}`)}</option>)}</select></label></>}
    <Button disabled={busy} variant="outline" onClick={() => void run(() => refresh())}>{common("refresh")}</Button>
    {message && <p className="workflow-note" role="status">{message}</p>}
    {!items.length && <ScreenPanel className="workflow-empty">{t("empty")}</ScreenPanel>}
    {items.map(item => <ScreenPanel className="managed-opportunity" key={item.id}>
      <p className="workflow-meta">{common("status")}: <strong data-status={item.status}>{common(`statuses.${item.status}`)}</strong></p>
      <OpportunityCard item={item} mode="managed" />
      {admin && <div className="workflow-actions workflow-divider">{(item.status === "pending" ? ["approve", "reject"] as const : item.status === "approved" ? ["hide"] as const : []).map(action =>
        <Button key={action} disabled={busy} variant={action === "approve" ? "default" : "outline"} onClick={() => void run(() => decide(item, action))}>{common(`actions.${action}`)}</Button>)}</div>}
    </ScreenPanel>)}
  </div>;
}
