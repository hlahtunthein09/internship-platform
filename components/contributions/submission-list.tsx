"use client";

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
  return <div className="space-y-4">
    {admin && <label>{t("status")} <select disabled={busy} value={status} onChange={event => {
      const value = event.target.value; setStatus(value); void run(() => refresh(value));
    }} className="border p-2">{["pending", "approved", "rejected", "hidden"].map(value => <option key={value} value={value}>{t(`statuses.${value}`)}</option>)}</select></label>}
    <button disabled={busy} className="border rounded p-2 ml-2" onClick={() => void run(() => refresh())}>{t("refresh")}</button>
    <p className="text-sm">{t(admin ? "adminLimit" : "ownLimit")}</p>
    {message && <p role="status">{message}</p>}
    {items.length === 0 && <p>{t("empty")}</p>}
    {items.map(item => <article key={item.id} className="border rounded p-4 space-y-2">
      <p>{t("status")}: <strong>{t(`statuses.${item.status}`)}</strong> · {item.isAnonymous ? t("anonymousName") : item.publicAuthorName} · {t(`languages.${item.originalLanguage}`)}</p>
      <p className="whitespace-pre-wrap">{item.body}</p>
      <Link href={`/companies/${item.companyId}`} className="underline">{t("company")}</Link>
      {admin && <div className="flex gap-3">{(item.status === "pending" ? ["approve", "reject"] as const : item.status === "approved" ? ["hide"] as const : []).map(action =>
        <button key={action} disabled={busy} className="border rounded px-3 py-1" onClick={() => void run(() => decide(item, action))}>{t(`actions.${action}`)}</button>)}</div>}
    </article>)}
  </div>;
}
