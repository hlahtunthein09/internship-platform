"use client";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { OpportunityApiError, submitOpportunity } from "@/lib/features/opportunities/client";

export function OpportunityForm({ companies, onUnauthenticated, beforeSubmit }: { companies: { id: string; name: string }[]; onUnauthenticated?: () => void; beforeSubmit?: () => Promise<boolean> }) {
  const t = useTranslations("opportunities"), errors = useTranslations("contributions");
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    setBusy(true); setMessage("");
    try {
      if (beforeSubmit && !await beforeSubmit()) return;
      const optional = Object.fromEntries(["requirements", "sourceDate", "deadline", "lastCheckedAt", "companyId"].flatMap(key => {
        const value = String(form.get(key) ?? "").trim(); return value ? [[key, value]] : [];
      }));
      await submitOpportunity({ title: String(form.get("title")), summary: String(form.get("summary")), sourceUrl: String(form.get("sourceUrl")), ...optional });
      setDone(true); setMessage(t("submitted"));
    } catch (error) {
      const code = error instanceof OpportunityApiError ? error.code : "UNAVAILABLE";
      if (code === "UNAUTHENTICATED") onUnauthenticated?.();
      setUncertain(code === "UNAVAILABLE");
      setMessage(errors.has(`errors.${code}`) ? errors(`errors.${code}`) : errors("uncertain"));
    } finally { setBusy(false); }
  }
  return <div className="remaining-screen">
    <p className="workflow-note" id="opportunity-submit-notice">{t("submitNotice")}</p>
    {!done && <ScreenPanel><form onSubmit={submit} className="workflow-form" aria-describedby="opportunity-submit-notice"><fieldset disabled={busy || uncertain} className="space-y-4">
      <label className="block">{t("titleField")} <Input name="title" required maxLength={200} className="w-full" /></label>
      <label className="block">{t("summary")} <Textarea name="summary" required maxLength={2000} rows={5} className="w-full" /></label>
      <label className="block">{t("requirements")} <Textarea name="requirements" maxLength={2000} rows={3} className="w-full" /></label>
      <label className="block">{t("sourceUrl")} <Input name="sourceUrl" type="url" required maxLength={2000} className="w-full" /></label>
      {["sourceDate", "deadline", "lastCheckedAt"].map(key => <label key={key} className="block">{t(key)} <Input name={key} type="date" /></label>)}
      <label className="block">{t("company")} <select name="companyId" defaultValue="" className=" h-11 rounded-input border border-input bg-background px-3 text-sm"><option value="">{t("noCompany")}</option>{companies.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
      <Button disabled={busy || uncertain}>{t(busy ? "submitting" : "submit")}</Button>
    </fieldset></form></ScreenPanel>}
    {message && <p className="workflow-note" role="status">{message}</p>}
    {uncertain && <p>{t("uncertainNotice")}</p>}
    <p><Link href="/my/opportunities" className="underline">{t("myTitle")}</Link></p>
  </div>;
}
