"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { submitContribution, ContributionApiError } from "@/lib/features/contributions/client";
import type { SubmissionInput } from "@/lib/features/contributions/schemas";

export function ContributionForm({ companyId }: { companyId: string }) {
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
      await submitContribution(companyId, {
        body: String(values.get("body")), originalLanguage: values.get("language") as SubmissionInput["originalLanguage"],
        isAnonymous: anonymous, occurredPeriod: String(values.get("period") ?? ""),
        ...(!anonymous ? { displayName: String(values.get("displayName")) } : {}),
      });
      setSubmitted(true); setMessage(t("submitted"));
    } catch (error) {
      setMessage(error instanceof ContributionApiError && t.has(`errors.${error.code}`) ? t(`errors.${error.code}`) : t("uncertain"));
    } finally { setBusy(false); }
  }
  return <div className="space-y-5">
    <p>{t("notice")}</p>
    {!submitted && <form onSubmit={submit} className="space-y-4">
      <label className="block">{t("body")} <Textarea name="body" required maxLength={2000} rows={8} className="block w-full" /></label>
      <label className="block">{t("language")} <select name="language" defaultValue="en" className="ml-2 h-11 rounded-input border border-input bg-background px-3 text-sm">{["en", "my", "th", "unknown"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
      <label className="block">{t("period")} <Input name="period" maxLength={40} placeholder="2026" /></label>
      <label className="block"><input type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} /> {t("anonymous")}</label>
      {!anonymous && <label className="block">{t("displayName")} <Input name="displayName" required maxLength={100} /><span className="block text-sm">{t("nameNotice")}</span></label>}
      <Button disabled={busy}>{t(busy ? "submitting" : "submit")}</Button>
    </form>}
    {message && <p role="status">{message}</p>}
    <Link className="underline" href="/my/experiences">{t("myTitle")}</Link>
  </div>;
}
