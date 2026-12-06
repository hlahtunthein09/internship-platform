"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { SuggestionCard } from "./suggestion-card";
import { decideSuggestion, searchSuggestionCompanies } from "@/lib/features/suggestions/client";
import { SupportApiError } from "@/lib/features/support/client";
import type { ReviewSuggestion } from "@/lib/features/suggestions/dto";
import type { DecisionInput } from "@/lib/features/suggestions/schemas";
export function ReviewCard({ item, onResolved }: { item: ReviewSuggestion; onResolved: () => void }) {
  const t = useTranslations("suggestions"), [matches, setMatches] = useState(item.matches), [busy, setBusy] = useState(false), [uncertain, setUncertain] = useState(false), [message, setMessage] = useState("");
  async function search(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setMessage("");
    try { setMatches((await searchSuggestionCompanies(String(form.get("q")))).items); }
    catch { setMessage(t("errors.UNAVAILABLE")); } finally { setBusy(false); }
  }
  async function decide(input: DecisionInput) {
    setBusy(true); setMessage("");
    try { await decideSuggestion(item.id, input); onResolved(); }
    catch (error) {
      const code = error instanceof SupportApiError ? error.code : "UNAVAILABLE";
      setMessage(t(`errors.${code}`)); setUncertain(code === "UNAVAILABLE" || code === "CONFLICT");
    } finally { setBusy(false); }
  }
  const expected = { expectedStatus: "pending" as const, expectedVersion: item.contentVersion };
  function create(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget), sourceUrl = String(form.get("sourceUrl") ?? "").trim();
    void decide({ ...expected, action: "create", industry: String(form.get("industry")), summary: String(form.get("summary")), ...(sourceUrl ? { sourceUrl } : {}) });
  }
  function link(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); void decide({ ...expected, action: "link", companyId: String(new FormData(event.currentTarget).get("companyId")) });
  }
  return <article className="border rounded p-4 space-y-4"><SuggestionCard item={item} />
    {item.status === "pending" && <fieldset disabled={busy || uncertain} className="space-y-4">
      <h3 className="font-semibold">{t("matches")}</h3><p>{t("duplicateNotice")}</p>
      <form onSubmit={search} className="flex flex-wrap gap-2"><label>{t("search")} <input name="q" required maxLength={100} defaultValue={item.name.slice(0, 100)} className="border p-2" /></label><button className="border p-2">{t("search")}</button></form>
      <p>{t("matchBound")}</p>{!matches.length && <p>{t("noMatches")}</p>}
      <form onSubmit={link} className="space-y-2"><label className="block">{t("existingCompany")} <select key={matches.map(m => m.id).join()} name="companyId" required defaultValue="" className="border p-2 max-w-full"><option value="">{t("choose")}</option>{matches.map(m => <option key={m.id} value={m.id} disabled={!m.isPublished}>{m.name} · {m.location}{!m.isPublished ? ` · ${t("unpublished")}` : ""}</option>)}</select></label><button className="border p-2">{t("link")}</button></form>
      <details><summary>{t("create")}</summary><p>{t("createNotice")}</p><form onSubmit={create} className="space-y-2">
        <label className="block">{t("industry")}<input name="industry" required maxLength={100} className="block border p-2 w-full" /></label>
        <label className="block">{t("summary")}<textarea name="summary" required maxLength={2000} rows={4} className="block border p-2 w-full" /></label>
        <label className="block">{t("source")}<input name="sourceUrl" type="url" maxLength={2000} className="block border p-2 w-full" /></label>
        <button className="border p-2">{t("create")}</button>
      </form></details><button type="button" onClick={() => void decide({ ...expected, action: "reject" })} className="border p-2">{t("reject")}</button>
    </fieldset>}{message && <p role="status">{message}</p>}{uncertain && <p>{t("uncertain")}</p>}
  </article>;
}
