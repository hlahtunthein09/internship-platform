"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { askQuestion, addReply, SupportApiError } from "@/lib/features/support/client";

export function PostForm({ discussionId, onUnauthenticated, beforeSubmit }: { discussionId?: string; onUnauthenticated?: () => void; beforeSubmit?: () => Promise<boolean> }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("support"), router = useRouter();
  const [anonymous, setAnonymous] = useState(true), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    const value = { body: String(form.get("body")), originalLanguage: String(form.get("language")) as "en" | "my" | "th" | "unknown", isAnonymous: anonymous,
      ...(!anonymous ? { displayName: String(form.get("displayName")) } : {}) };
    try {
      if (beforeSubmit && !await beforeSubmit()) return;
      const result = discussionId ? await addReply(discussionId, value) : await askQuestion({ ...value, title: String(form.get("title")) });
      setDone(true); setMessage(t("published"));
      if (!discussionId) router.push(`/support/${result.id}`);
      router.refresh();
    } catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      if (code === "UNAUTHENTICATED") onUnauthenticated?.();
      setUncertain(code === "UNAVAILABLE"); setMessage(t(`errors.${code}`));
    } finally { setBusy(false); }
  }
  return <div className="workflow-form"><p className="workflow-note">{t("contributionNotice")}</p>{!done && <form onSubmit={submit}><fieldset disabled={busy || uncertain} className="workflow-form">
    {!discussionId && <label className="block">{t("titleField")}<Input name="title" required maxLength={200} className="w-full" /></label>}
    <label className="block">{t("body")}<Textarea name="body" required maxLength={2000} rows={5} className="w-full" /></label>
    <label className="block">{t("language")} <select name="language" defaultValue="unknown" className=" h-11 rounded-input border border-input bg-background px-3 text-sm"><option value="unknown">{t("unknown")}</option><option value="en">{languages("en")}</option><option value="my">{languages("my")}</option><option value="th">{languages("th")}</option></select></label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} /> {t("anonymousChoice")}</label>
    {!anonymous && <label className="block">{t("displayName")}<Input name="displayName" required maxLength={100} className="block" /></label>}
    <Button className="justify-self-start">{busy ? t("working") : discussionId ? t("reply") : t("ask")}</Button>
  </fieldset></form>}{message && <p role="status">{message}</p>}{uncertain && <p>{t("uncertain")}</p>}</div>;
}
