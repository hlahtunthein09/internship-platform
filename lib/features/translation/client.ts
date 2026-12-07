import type { ContentType, TranslationField, TargetLanguage, TranslationResult } from "./contracts";

export class TranslationApiError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}

export async function requestPublicTranslation(contentType: ContentType, contentId: string, field: TranslationField, targetLanguage: TargetLanguage, originalText: string, originalVersion?: number, originalLanguage?: string): Promise<TranslationResult> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(originalText));
  const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const response = await fetch("/api/translate", {
    method: "POST", credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentType, contentId, field, targetLanguage }),
  });
  const payload = await response.json();
  if (!response.ok) throw new TranslationApiError(payload.error?.code ?? "UNAVAILABLE");
  const result = payload.data;
  if (!result || result.contentType !== contentType || result.contentId !== contentId || result.field !== field || result.targetLanguage !== targetLanguage ||
    result.textFingerprint !== fingerprint || !Number.isSafeInteger(result.contentVersion) || result.contentVersion < 0 ||
    (originalVersion !== undefined && result.contentVersion !== originalVersion) || (originalLanguage !== undefined && originalLanguage !== "unknown" && result.originalLanguage !== originalLanguage) ||
    typeof result.text !== "string" || !result.text.length || result.text.length > 12000) throw new TranslationApiError("CONFLICT");
  return result;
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
