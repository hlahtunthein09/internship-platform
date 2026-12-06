"use client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { sendSuggestion } from "@/lib/features/suggestions/client";
import { SupportApiError } from "@/lib/features/support/client";
export function SuggestionForm() {
  const t = useTranslations("suggestions"), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    try {
      const websiteUrl = String(form.get("websiteUrl") ?? "").trim();
      await sendSuggestion({ name: String(form.get("name")), location: String(form.get("location")), ...(websiteUrl ? { websiteUrl } : {}) });
      setDone(true); setMessage(t("submitted"));
    } catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      setUncertain(code === "UNAVAILABLE"); setMessage(t(`errors.${code}`));
    } finally { setBusy(false); }
  }
  return <div className="space-y-4"><p>{t("notice")}</p>{!done && <form onSubmit={submit}><fieldset disabled={busy || uncertain} className="space-y-3">
    <label className="block">{t("name")}<Input name="name" required maxLength={200} className="block    w-full" /></label>
    <label className="block">{t("location")}<Input name="location" required maxLength={200} className="block    w-full" /></label>
    <label className="block">{t("website")}<Input name="websiteUrl" type="url" maxLength={2000} className="block    w-full" /></label>
    <Button >{busy ? t("working") : t("submit")}</Button>
  </fieldset></form>}{message && <p role="status">{message}</p>}{uncertain && <p>{t("uncertain")}</p>}<Link href="/my/company-suggestions" className="underline">{t("myTitle")}</Link></div>;
}
