"use client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { sendReport } from "@/lib/features/reports/client";
import { SupportApiError } from "@/lib/features/support/client";
import type { ReportInput } from "@/lib/features/reports/schemas";
export function ReportControl({ targetType, targetId }: Pick<ReportInput, "targetType" | "targetId">) {
  const t = useTranslations("support"), [busy, setBusy] = useState(false), [disabled, setDisabled] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    try {
      const details = String(form.get("details") ?? "").trim();
      await sendReport({ targetType, targetId, reasonCode: String(form.get("reason")) as ReportInput["reasonCode"], ...(details ? { details } : {}) });
      setMessage(t("reportSent")); setDisabled(true);
    } catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      setMessage(t(`errors.${code}`)); setDisabled(code === "UNAVAILABLE" || code === "CONFLICT");
    } finally { setBusy(false); }
  }
  return <details className="report-control"><summary>{t("report")}</summary><p className="workflow-meta">{t("reportNotice")}</p>
    <form className="workflow-form" onSubmit={submit}><fieldset disabled={busy || disabled} className="space-y-2">
      <label className="block">{t("reason")} <select name="reason" className="border p-2">{["harassment", "privacy", "unsafe", "spam", "other"].map(reason => <option value={reason} key={reason}>{t(`reasons.${reason}`)}</option>)}</select></label>
      <label className="block">{t("details")}<textarea name="details" maxLength={1000} className="block border p-2 w-full" /></label>
      <Button variant="outline">{busy ? t("working") : t("sendReport")}</Button>
    </fieldset></form>{message && <p className="workflow-note" role="status">{message}</p>}<Link href="/my/reports" className="underline">{t("myReports")}</Link>
  </details>;
}
