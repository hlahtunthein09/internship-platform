"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { requestTranslation, TranslationApiError } from "@/lib/features/translation/client";
import type { TargetLanguage, TranslationResult } from "@/lib/features/translation/contracts";

export function ExperienceTranslation({ contentId, originalText, originalLanguage, originalVersion, compact = false }: {
  contentId: string; originalText: string; originalLanguage: string; originalVersion: number; compact?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("translation");
  const [target, setTarget] = useState<TargetLanguage>(["en", "my", "th"].includes(locale) ? locale as TargetLanguage : "en");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [original, setOriginal] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sameLanguage, setSameLanguage] = useState(false);
  async function translate() {
    if (compact && target === originalLanguage) {
      setOriginal(true); setResult(null); setError(""); setSameLanguage(true); return;
    }
    if (compact && result?.targetLanguage === target) { setOriginal(false); return; }
    setBusy(true); setError(""); setOriginal(true); setResult(null);
    setSameLanguage(false);
    try {
      const translated = await requestTranslation(contentId, target, originalVersion);
      setResult(translated); setOriginal(translated.isOriginal);
    } catch (error) {
      setError(error instanceof TranslationApiError && t.has(`errors.${error.code}`) ? t(`errors.${error.code}`) : t("errors.UNAVAILABLE"));
    } finally { setBusy(false); }
  }
  if (compact) return <div className="experience-translation translation-compact">
    <p lang={original ? originalLanguage === "unknown" ? undefined : originalLanguage : result?.targetLanguage} className="experience-body">{original ? originalText : result?.text}</p>
    <div className="translation-inline-actions">
      <button type="button" disabled={busy} onClick={() => original ? translate() : setOriginal(true)}>{t(busy ? "translating" : original ? "seeTranslation" : "showOriginal")}</button>
      <label><span className="sr-only">{t("target")}</span><select value={target} disabled={busy} aria-label={t("target")} onChange={event => {
        setTarget(event.target.value as TargetLanguage); setOriginal(true); setResult(null); setError(""); setSameLanguage(false);
      }}>{["en", "my", "th"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
    </div>
    {result && !result.isOriginal && !original && <details className="translation-disclosure"><summary>{t("label")}</summary><p>{t("disclaimer")}</p></details>}
    {sameLanguage && <p role="status" className="post-meta">{t("sameLanguage")}</p>}
    {error && <p role="status" className="post-meta">{error}</p>}
  </div>;
  return <div className="experience-translation">
    <p lang={original ? originalLanguage === "unknown" ? undefined : originalLanguage : result?.targetLanguage}
      className="experience-body">{original ? originalText : result?.text}</p>
    <div className="experience-translation-controls">
      <label>{t("target")} <select className="experience-target" value={target} disabled={busy} onChange={event => {
        setTarget(event.target.value as TargetLanguage); setOriginal(true); setResult(null); setError("");
      }}>{["en", "my", "th"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
      <Button type="button" variant="secondary" disabled={busy} onClick={() => void translate()}>{t(busy ? "translating" : "translate")}</Button>
      {result && !result.isOriginal && <Button type="button" variant="link" onClick={() => setOriginal(value => !value)}>{t(original ? "showTranslation" : "showOriginal")}</Button>}
    </div>
    {result && !result.isOriginal && !original && <p className="text-sm text-muted-foreground">{t("label")} {t("disclaimer")}</p>}
    {(result?.isOriginal || sameLanguage) && <p role="status">{t("sameLanguage")}</p>}
    {error && <p role="status">{error}</p>}
  </div>;
}
