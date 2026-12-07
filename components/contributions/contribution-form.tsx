"use client";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { submitContribution, ContributionApiError } from "@/lib/features/contributions/client";
import type { SubmissionInput } from "@/lib/features/contributions/schemas";
import "@/components/student-screens/company-screens.css";

export function ContributionForm({ companyId, onUnauthenticated, beforeSubmit }: { companyId: string; onUnauthenticated?: () => void; beforeSubmit?: () => Promise<boolean> }) {
  const t = useTranslations("contributions");
  const [anonymous, setAnonymous] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true); setMessage("");
    try {
      if (beforeSubmit && !await beforeSubmit()) return;
      await submitContribution(companyId, {
        body: String(values.get("body")), originalLanguage: values.get("language") as SubmissionInput["originalLanguage"],
        isAnonymous: anonymous, occurredPeriod: String(values.get("period") ?? ""),
        ...(!anonymous ? { displayName: String(values.get("displayName")) } : {}),
      });
      setSubmitted(true); setMessage(t("submitted"));
    } catch (error) {
      if (error instanceof ContributionApiError && error.code === "UNAUTHENTICATED") onUnauthenticated?.();
      setMessage(error instanceof ContributionApiError && t.has(`errors.${error.code}`) ? t(`errors.${error.code}`) : t("uncertain"));
    } finally { setBusy(false); }
  }
  return <div className="student-detail-grid contribution-layout">
    <div className="contribution-main">
      {!submitted && <form onSubmit={submit} className="contribution-form" aria-describedby="contribution-safety-notice">
        <Card className="student-section contribution-section">
          <label className="contribution-field"><span className="contribution-field-heading">{t("body")}</span><Textarea name="body" required maxLength={2000} rows={8} /></label>
          <div className="contribution-fields-row">
            <label className="contribution-field">{t("language")}<select name="language" defaultValue="en">{["en", "my", "th", "unknown"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
            <label className="contribution-field">{t("period")}<Input name="period" maxLength={40} placeholder="2026" /></label>
          </div>
        </Card>
        <Card className="student-section contribution-section">
          <label className="contribution-privacy-choice"><input type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} /><span>{t("anonymous")}</span></label>
          {!anonymous && <label className="contribution-field">{t("displayName")}<Input name="displayName" required maxLength={100} /><span className="contribution-help">{t("nameNotice")}</span></label>}
          <div className="contribution-actions"><Button disabled={busy}>{t(busy ? "submitting" : "submit")}</Button></div>
        </Card>
      </form>}
      {message && <Card className="student-section contribution-feedback"><p role="status">{message}</p></Card>}
      <Button asChild variant="outline"><Link href="/my/experiences">{t("myTitle")}</Link></Button>
    </div>
    <aside className="contribution-guidance">
      <Card className="contribution-privacy-panel"><Image src="/design/ui03/company-privacy.svg" width={20} height={20} alt="" /><p id="contribution-safety-notice">{t("notice")}</p></Card>
    </aside>
  </div>;
}
