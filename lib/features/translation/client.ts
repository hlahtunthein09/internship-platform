import type { TargetLanguage, TranslationResult } from "./contracts";

export class TranslationApiError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}
export async function requestTranslation(contentId: string, targetLanguage: TargetLanguage, originalVersion: number): Promise<TranslationResult> {
  const response = await fetch("/api/translate", {
    method: "POST", credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: "experience", contentId, targetLanguage }),
  });
  const payload = await response.json();
  if (!response.ok) throw new TranslationApiError(payload.error?.code ?? "UNAVAILABLE");
  // An open page may still display an older approved original. Never pair it
  // with a newer translation, including the same-language original response.
  if (payload.data.contentVersion !== originalVersion) throw new TranslationApiError("CONFLICT");
  return payload.data;
}
