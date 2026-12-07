"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { requestPublicTranslation, TranslationApiError } from "@/lib/features/translation/client";
import type { ContentType, TranslationField, TargetLanguage, TranslationResult } from "@/lib/features/translation/contracts";

type Props = { contentType: ContentType; contentId: string; fields: Partial<Record<TranslationField, string | null>>; originalLanguage?: string; originalVersion?: number; eligible?: boolean; children: ReactNode };
const Context = createContext<{ values: Partial<Record<TranslationField, string>>; language?: string; controls: ReactNode } | null>(null);

export function PublicTranslation(props: Props) {
  const locale = useLocale();
  return <TranslationSession key={JSON.stringify([props.contentType, props.contentId, props.fields, props.originalLanguage, props.originalVersion, props.eligible, locale])} {...props} locale={locale} />;
}

function TranslationSession({ contentType, contentId, fields, originalLanguage = "unknown", originalVersion, eligible = true, children, locale }: Props & { locale: string }) {
  const t = useTranslations("translation");
  const [target, setTarget] = useState<TargetLanguage>(["en", "my", "th"].includes(locale) ? locale as TargetLanguage : "en");
  const [results, setResults] = useState<TranslationResult[] | null>(null);
  const [original, setOriginal] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState(""), [same, setSame] = useState(false);
  async function translate() {
    if (target === originalLanguage) { setSame(true); setError(""); return; }
    if (results) { setOriginal(false); return; }
    setBusy(true); setError(""); setOriginal(true); setSame(false);
    try {
      const translated: TranslationResult[] = [];
      for (const [field, text] of Object.entries(fields)) {
        if (!text) continue;
        translated.push(await requestPublicTranslation(contentType, contentId, field as TranslationField, target, text, originalVersion, originalLanguage));
      }
      if (new Set(translated.map(result => result.contentVersion)).size > 1) throw new TranslationApiError("CONFLICT");
      setResults(translated); setOriginal(translated.every(result => result.isOriginal));
      setSame(translated.every(result => result.isOriginal));
    } catch (cause) {
      setResults(null); setError(cause instanceof TranslationApiError && t.has(`errors.${cause.code}`) ? t(`errors.${cause.code}`) : t("errors.UNAVAILABLE"));
    } finally { setBusy(false); }
  }
  const values = original ? {} : Object.fromEntries((results ?? []).map(result => [result.field, result.text]));
  const controls = eligible && <div className="translation-compact">
    <div className="translation-inline-actions"><button type="button" disabled={busy} onClick={() => original ? translate() : setOriginal(true)}>{t(busy ? "translating" : original ? "seeTranslation" : "showOriginal")}</button>
      <label><span className="sr-only">{t("target")}</span><select value={target} disabled={busy} aria-label={t("target")} onChange={event => { setTarget(event.target.value as TargetLanguage); setResults(null); setOriginal(true); setError(""); setSame(false); }}>{["en", "my", "th"].map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}</select></label>
    </div>
    {!original && <details className="translation-disclosure"><summary>{t("label")}</summary><p>{t("disclaimer")}</p></details>}
    {(error || same) && <p className="post-meta" role="status">{error || t("sameLanguage")}</p>}
  </div>;
  return <Context.Provider value={{ values, language: original ? originalLanguage === "unknown" ? undefined : originalLanguage : target, controls }}>{children}</Context.Provider>;
}

export function useTranslatedValue(field: TranslationField, original: string) {
  const context = useContext(Context);
  return { text: context?.values[field] ?? original, language: context?.language };
}
export function TranslatedText({ field, original }: { field: TranslationField; original: string }) {
  const { text, language } = useTranslatedValue(field, original);
  return <span lang={language}>{text}</span>;
}
export function TranslationControls() { return useContext(Context)?.controls ?? null; }
