"use client";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { OpportunityApiError, submitOpportunity } from "@/lib/features/opportunities/client";

export function OpportunityForm({ companies }: { companies: { id: string; name: string }[] }) {
  const t = useTranslations("opportunities"), errors = useTranslations("contributions");
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    setBusy(true); setMessage("");
    try {
      const optional = Object.fromEntries(["requirements", "sourceDate", "deadline", "lastCheckedAt", "companyId"].flatMap(key => {
        const value = String(form.get(key) ?? "").trim(); return value ? [[key, value]] : [];
      }));
      await submitOpportunity({ title: String(form.get("title")), summary: String(form.get("summary")), sourceUrl: String(form.get("sourceUrl")), ...optional });
      setDone(true); setMessage(t("submitted"));
    } catch (error) {
      const code = error instanceof OpportunityApiError ? error.code : "UNAVAILABLE";
      setUncertain(code === "UNAVAILABLE");
      setMessage(errors.has(`errors.${code}`) ? errors(`errors.${code}`) : errors("uncertain"));
    } finally { setBusy(false); }
  }
  return <div className="space-y-4">
    <p>{t("submitNotice")}</p>
    {!done && <form onSubmit={submit} className="space-y-4"><fieldset disabled={busy || uncertain} className="space-y-4">
      <label className="block">{t("titleField")} <input name="title" required maxLength={200} className="block border rounded p-2 w-full" /></label>
      <label className="block">{t("summary")} <textarea name="summary" required maxLength={2000} rows={5} className="block border rounded p-2 w-full" /></label>
      <label className="block">{t("requirements")} <textarea name="requirements" maxLength={2000} rows={3} className="block border rounded p-2 w-full" /></label>
      <label className="block">{t("sourceUrl")} <input name="sourceUrl" type="url" required maxLength={2000} className="block border rounded p-2 w-full" /></label>
      {["sourceDate", "deadline", "lastCheckedAt"].map(key => <label key={key} className="block">{t(key)} <input name={key} type="date" className="border rounded p-2" /></label>)}
      <label className="block">{t("company")} <select name="companyId" defaultValue="" className="border rounded p-2"><option value="">{t("noCompany")}</option>{companies.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
      <button disabled={busy || uncertain} className="border rounded px-4 py-2">{t(busy ? "submitting" : "submit")}</button>
    </fieldset></form>}
    {message && <p role="status">{message}</p>}
    {uncertain && <p>{t("uncertainNotice")}</p>}
    <p><Link href="/my/opportunities" className="underline">{t("myTitle")}</Link></p>
  </div>;
}
