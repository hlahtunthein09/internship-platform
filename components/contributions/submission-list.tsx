"use client";
import { Button } from "@/components/ui/button";
import { ScreenPanel } from "@/components/remaining-screens/screen";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { readOwnContributions, readModerationQueue, decideContribution, ContributionApiError } from "@/lib/features/contributions/client";
import type { SubmissionDto } from "@/lib/features/contributions/dto";
import type { ModerationInput } from "@/lib/features/contributions/schemas";

export function SubmissionList({ initialItems, admin = false }: { initialItems: SubmissionDto[]; admin?: boolean }) {
  const t = useTranslations("contributions");
  const [items, setItems] = useState(initialItems);
  const [status, setStatus] = useState("pending");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function refresh(filter = status) {
    const result = admin ? await readModerationQueue(filter) : await readOwnContributions();
    setItems(result.items);
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await action(); }
    catch (error) { setMessage(error instanceof ContributionApiError && t.has(`errors.${error.code}`) ? t(`errors.${error.code}`) : t("uncertain")); }
    finally { setBusy(false); }
  }
  async function decide(item: SubmissionDto, action: ModerationInput["action"]) {
    await decideContribution(item.id, { action, expectedStatus: item.status as ModerationInput["expectedStatus"], expectedVersion: item.contentVersion });
    await refresh(); setMessage(t("saved"));
  }
  return <div className="moderation-workflow workflow-list">
    {admin && <label>{t("status")} <select disabled={busy} value={status} onChange={event => {
      const value = event.target.value; setStatus(value); void run(() => refresh(value));
    }} className="border p-2">{["pending", "approved", "rejected", "hidden"].map(value => <option key={value} value={value}>{t(`statuses.${value}`)}</option>)}</select></label>}
    <Button disabled={busy} variant="outline" onClick={() => void run(() => refresh())}>{t("refresh")}</Button>
    <p className="workflow-meta">{t(admin ? "adminLimit" : "ownLimit")}</p>
    {message && <p className="workflow-note" role="status">{message}</p>}
    {items.length === 0 && <ScreenPanel className="workflow-empty">{t("empty")}</ScreenPanel>}
    {items.map(item => <ScreenPanel role="article" key={item.id}>
      <p className="workflow-meta"><strong data-status={item.status}>{t("status")}: {t(`statuses.${item.status}`)}</strong><span>{item.isAnonymous ? t("anonymousName") : item.publicAuthorName}</span><span>{t(`languages.${item.originalLanguage}`)}</span></p>
      <p className="whitespace-pre-wrap">{item.body}</p>
      <Link href={`/companies/${item.companyId}`} className="underline">{t("company")}</Link>
      {admin && <div className="workflow-actions workflow-divider">{(item.status === "pending" ? ["approve", "reject"] as const : item.status === "approved" ? ["hide"] as const : []).map(action =>
        <Button key={action} disabled={busy} variant={action === "approve" ? "default" : "outline"} onClick={() => void run(() => decide(item, action))}>{t(`actions.${action}`)}</Button>)}</div>}
    </ScreenPanel>)}
  </div>;
}
