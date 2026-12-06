"use client";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { ReviewReport } from "@/lib/features/reports/dto";
import { readReportQueue, decideReport } from "@/lib/features/reports/client";
import { SupportApiError } from "@/lib/features/support/client";
export function ReportManager({ initialItems }: { initialItems: ReviewReport[] }) {
  const t = useTranslations("support"), [items, setItems] = useState(initialItems), [status, setStatus] = useState("open"), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  async function load(selected: string) {
    setBusy(true); setMessage("");
    try { setItems((await readReportQueue(selected)).items); setStatus(selected); }
    catch { setMessage(t("errors.UNAVAILABLE")); } finally { setBusy(false); }
  }
  async function decide(id: string, action: "hide" | "dismiss") {
    setBusy(true); setMessage("");
    try { await decideReport(id, { action, expectedStatus: "open" }); setItems(items.filter(item => item.id !== id)); }
    catch (error) { setMessage(t(`errors.${error instanceof SupportApiError ? error.code : "UNAVAILABLE"}`)); setItems([]); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4"><p>{t("adminNotice")}</p><label>{t("status")} <select disabled={busy} value={status} onChange={e => void load(e.target.value)}>{["open", "dismissed", "hidden"].map(s => <option key={s} value={s}>{t(`statuses.${s}`)}</option>)}</select></label>
    <button disabled={busy} onClick={() => void load(status)} className="border p-2">{t("refresh")}</button><p>{t("reportBound")}</p>
    {message && <p role="status">{message}</p>}{!items.length && <p>{t("emptyReports")}</p>}
    {items.map(item => <article key={item.id} className="border rounded p-4 space-y-2"><p>{t(`targets.${item.targetType}`)} · {t(`reasons.${item.reasonCode}`)} · {t(`statuses.${item.status}`)}</p>
      {item.target?.title && <h2>{item.target.title}</h2>}<p className="whitespace-pre-wrap">{item.target?.body ?? t("targetUnavailable")}</p>
      <p className="whitespace-pre-wrap">{item.details}</p><Link href={item.targetType === "preparation_tip" ? `/preparation/tips/${item.targetId}` : item.targetType === "discussion" ? `/support/${item.targetId}` : item.targetType === "opportunity" ? "/opportunities" : item.target?.discussionId ? `/support/${item.target.discussionId}` : "/support"} className="underline">{t("viewContent")}</Link>
      {item.status === "open" && <div className="flex gap-3"><button disabled={busy} className="border p-2" onClick={() => void decide(item.id, "hide")}>{t("hide")}</button><button disabled={busy} className="border p-2" onClick={() => void decide(item.id, "dismiss")}>{t("dismiss")}</button></div>}
    </article>)}
  </div>;
}
