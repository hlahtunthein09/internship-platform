"use client";
import { Button } from "@/components/ui/button";
import { ScreenPanel } from "@/components/remaining-screens/screen";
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
  return <div className="moderation-workflow workflow-list"><ScreenPanel className="workflow-note">{t("adminNotice")}</ScreenPanel><label>{t("status")} <select disabled={busy} value={status} onChange={e => void load(e.target.value)}>{["open", "dismissed", "hidden"].map(s => <option key={s} value={s}>{t(`statuses.${s}`)}</option>)}</select></label>
    <Button disabled={busy} onClick={() => void load(status)} variant="outline">{t("refresh")}</Button><p className="workflow-meta">{t("reportBound")}</p>
    {message && <p className="workflow-note" role="status">{message}</p>}{!items.length && <ScreenPanel className="workflow-empty">{t("emptyReports")}</ScreenPanel>}
    {items.map(item => <ScreenPanel role="article" key={item.id}><p className="workflow-meta"><span>{t(`targets.${item.targetType}`)}</span><span>{t(`reasons.${item.reasonCode}`)}</span><strong data-status={item.status}>{t(`statuses.${item.status}`)}</strong></p>
      {item.target?.title && <h2 className="workflow-card-title">{item.target.title}</h2>}<p className="whitespace-pre-wrap">{item.target?.body ?? t("targetUnavailable")}</p>
      <p className="whitespace-pre-wrap">{item.details}</p><Link href={item.targetType === "preparation_tip" ? `/preparation/tips/${item.targetId}` : item.targetType === "discussion" ? `/support/${item.targetId}` : item.targetType === "opportunity" ? "/opportunities" : item.target?.discussionId ? `/support/${item.target.discussionId}` : "/support"} className="underline">{t("viewContent")}</Link>
      {item.status === "open" && <div className="workflow-actions workflow-divider"><Button variant="outline" disabled={busy} onClick={() => void decide(item.id, "hide")}>{t("hide")}</Button><Button variant="outline" disabled={busy} onClick={() => void decide(item.id, "dismiss")}>{t("dismiss")}</Button></div>}
    </ScreenPanel>)}
  </div>;
}
