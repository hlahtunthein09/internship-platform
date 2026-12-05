"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { requestTranslation, TranslationApiError } from "@/lib/features/translation/client";
import type { TargetLanguage, TranslationResult } from "@/lib/features/translation/contracts";

export function ExperienceTranslation({ contentId, originalText, originalLanguage, originalVersion }: {
  contentId: string; originalText: string; originalLanguage: string; originalVersion: number;
}) {
  const locale = useLocale();
  const t = useTranslations("translation");
  const [target, setTarget] = useState<TargetLanguage>(["en", "my", "th"].includes(locale) ? locale as TargetLanguage : "en");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [original, setOriginal] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function translate() {
    setBusy(true); setError(""); setOriginal(true); setResult(null);
    try {
      const translated = await requestTranslation(contentId, target, originalVersion);
      setResult(translated); setOriginal(translated.isOriginal);
    } catch (error) {
      setError(error instanceof TranslationApiError && t.has(`errors.${error.code}`) ? t(`errors.${error.code}`) : t("errors.UNAVAILABLE"));
    } finally { setBusy(false); }
  }
  return <div className="space-y-3">
    <p lang={original ? originalLanguage === "unknown" ? undefined : originalLanguage : result?.targetLanguage}
      className="whitespace-pre-wrap break-words leading-relaxed">{original ? originalText : result?.text}</p>
    <div className="flex flex-wrap gap-3 items-center">
      <label>{t("target")} <select className="border rounded p-1" value={target} disabled={busy} onChange={event => {
        setTarget(event.target.value as TargetLanguage); setOriginal(true); setResult(null); setError("");
      }}>{["en", "my", "th"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
      <button className="border rounded px-3 py-1" disabled={busy} onClick={() => void translate()}>{t(busy ? "translating" : "translate")}</button>
      {result && !result.isOriginal && <button className="underline" onClick={() => setOriginal(value => !value)}>{t(original ? "showTranslation" : "showOriginal")}</button>}
    </div>
    {result && !result.isOriginal && !original && <p className="text-sm text-muted-foreground">{t("label")} {t("disclaimer")}</p>}
    {result?.isOriginal && <p role="status">{t("sameLanguage")}</p>}
    {error && <p role="status">{error}</p>}
  </div>;
}
