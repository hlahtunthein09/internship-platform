"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { sendPreparationTip } from "@/lib/features/preparation/client";
import { SupportApiError } from "@/lib/features/support/client";
export function TipForm() {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("preparation"), router = useRouter();
  const [anonymous, setAnonymous] = useState(true), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    try {
      const result = await sendPreparationTip({ body: String(form.get("body")), originalLanguage: String(form.get("language")) as "en" | "my" | "th" | "unknown", isAnonymous: anonymous,
        ...(!anonymous ? { displayName: String(form.get("displayName")) } : {}) });
      setDone(true); router.push(`/preparation/tips/${result.id}`); router.refresh();
    } catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      setMessage(t(`errors.${code}`)); setUncertain(code === "UNAVAILABLE");
    } finally { setBusy(false); }
  }
  return <div className="space-y-4"><p>{t("tipNotice")}</p>{!done && <form onSubmit={submit}><fieldset disabled={busy || uncertain} className="space-y-3">
    <label className="block">{t("body")}<textarea name="body" required rows={5} maxLength={2000} className="block border rounded p-2 w-full" /></label>
    <label className="block">{t("language")} <select name="language" defaultValue="unknown" className="border p-2"><option value="unknown">{t("unknown")}</option><option value="en">{languages("en")}</option><option value="my">{languages("my")}</option><option value="th">{languages("th")}</option></select></label>
    <label className="block"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} /> {t("anonymousChoice")}</label>
    {!anonymous && <label className="block">{t("displayName")}<input name="displayName" required maxLength={100} className="block border p-2" /></label>}
    <button className="border rounded p-2">{busy ? t("working") : t("share")}</button>
  </fieldset></form>}{message && <p role="status">{message}</p>}{uncertain && <p>{t("uncertain")}</p>}<Link href="/my/preparation-tips" className="underline">{t("myTips")}</Link></div>;
}
