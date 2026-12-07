"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { sendPreparationTip } from "@/lib/features/preparation/client";
import { SupportApiError } from "@/lib/features/support/client";
export function TipForm({ onUnauthenticated, beforeSubmit }: { onUnauthenticated?: () => void; beforeSubmit?: () => Promise<boolean> } = {}) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("preparation"), router = useRouter();
  const [anonymous, setAnonymous] = useState(true), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    try {
      if (beforeSubmit && !await beforeSubmit()) return;
      const result = await sendPreparationTip({ body: String(form.get("body")), originalLanguage: String(form.get("language")) as "en" | "my" | "th" | "unknown", isAnonymous: anonymous,
        ...(!anonymous ? { displayName: String(form.get("displayName")) } : {}) });
      setDone(true); router.push(`/preparation/tips/${result.id}`); router.refresh();
    } catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      if (code === "UNAUTHENTICATED") onUnauthenticated?.();
      setMessage(t(`errors.${code}`)); setUncertain(code === "UNAVAILABLE");
    } finally { setBusy(false); }
  }
  return <div className="workflow-form"><p className="workflow-note">{t("tipNotice")}</p>{!done && <form onSubmit={submit}><fieldset disabled={busy || uncertain} className="workflow-form">
    <label className="block">{t("body")}<Textarea name="body" required rows={5} maxLength={2000} className="w-full" /></label>
    <label className="block">{t("language")} <select name="language" defaultValue="unknown" className=" h-11 rounded-input border border-input bg-background px-3 text-sm"><option value="unknown">{t("unknown")}</option><option value="en">{languages("en")}</option><option value="my">{languages("my")}</option><option value="th">{languages("th")}</option></select></label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} /> {t("anonymousChoice")}</label>
    {!anonymous && <label className="block">{t("displayName")}<Input name="displayName" required maxLength={100} className="block" /></label>}
    <Button className="justify-self-start">{busy ? t("working") : t("share")}</Button>
  </fieldset></form>}{message && <p role="status">{message}</p>}{uncertain && <p>{t("uncertain")}</p>}<Link href="/my/preparation-tips" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{t("myTips")}</Link></div>;
}
