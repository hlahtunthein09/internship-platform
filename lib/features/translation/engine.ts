import { translationInput, TRANSLATABLE_FIELDS, TranslationError } from "./contracts.ts";
import type { TranslationResult, TranslationProvider, TranslationStore } from "./contracts.ts";

// Pure orchestration with explicit ports. Production connects only real DB/Google
// adapters; tests inject fakes without a runtime mock mode or persisted fake data.
export async function translatePublic(input: unknown, store: TranslationStore, provider: TranslationProvider): Promise<TranslationResult> {
  const parsed = translationInput.safeParse(input);
  if (!parsed.success) throw new TranslationError("INVALID_INPUT");
  const { contentId, targetLanguage, contentType } = parsed.data;
  const field = parsed.data.field ?? "body";
  if (!await store.reserve("request", 1)) throw new TranslationError("QUOTA_EXCEEDED");
  const source = await store.source(contentId, contentType, field);
  if (!source) throw new TranslationError("NOT_FOUND");
  const characters = Array.from(source.body).length;
  if (characters < 1 || characters > (TRANSLATABLE_FIELDS[contentType] as Partial<Record<typeof field, number>>)[field]!) throw new TranslationError("INVALID_INPUT");
  async function recheck() {
    const latest = await store.source(contentId, contentType, field);
    if (!latest) throw new TranslationError("NOT_FOUND");
    if (latest.version !== source!.version || latest.body !== source!.body || latest.language !== source!.language || latest.fingerprint !== source!.fingerprint) {
      throw new TranslationError("CONFLICT");
    }
  }
  function dto(text: string, isOriginal: boolean, fromCache: boolean): TranslationResult {
    return { ...(source!.field ? { contentType, field, sourceFingerprint: source!.fingerprint, textFingerprint: source!.textFingerprint } : {}), contentId, contentVersion: source!.version, originalLanguage: source!.language, targetLanguage,
      text, isOriginal, fromCache, provider: isOriginal ? null : "Google Cloud Translation Basic v2" };
  }
  if (source.language === targetLanguage) {
    await recheck(); return dto(source.body, true, false);
  }
  const cached = await store.cached(source, targetLanguage);
  if (cached !== null) { await recheck(); return dto(cached, false, true); }
  if (!provider.configured()) throw new TranslationError("PROVIDER_UNAVAILABLE");
  const cost = Math.max(characters, provider.characters?.(source) ?? characters);
  if (!Number.isSafeInteger(cost) || cost > 8000) throw new TranslationError("INVALID_INPUT");
  // Existing quota RPC accepts <=2000 units per reservation; every payload unit
  // is charged, including placeholder overhead. A partial denied reservation is
  // never refunded or followed by a provider request.
  for (let remaining = cost; remaining > 0; remaining -= 2000) {
    if (!await store.reserve("characters", Math.min(2000, remaining))) throw new TranslationError("QUOTA_EXCEEDED");
  }
  const text = await provider.translate(source, targetLanguage);
  await recheck();
  const stored = await store.save(source, targetLanguage, text);
  if (stored === null) { await recheck(); throw new TranslationError("CONFLICT"); }
  await recheck();
  return dto(stored, false, false);
}
