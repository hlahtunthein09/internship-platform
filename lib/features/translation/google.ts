import { protectTranslation } from "./protection.ts";
import { z } from "zod";
import { TranslationError } from "./contracts.ts";
import type { TargetLanguage, TranslationSource } from "./contracts.ts";

const responseSchema = z.object({ data: z.object({ translations: z.array(z.object({
  translatedText: z.string().min(1).refine(text => Array.from(text).length <= 12000),
})).length(1) }) });
// Server wrapper supplies configuration. No environment, identifiers or metadata
// are sent from this adapter; only the already-authorized public source text.
export async function googleTranslate(source: TranslationSource, target: TargetLanguage, key: string,
  fetcher: typeof fetch = fetch): Promise<string> {
  if (!key || /^(your-|placeholder|replace|example)/i.test(key)) throw new TranslationError("PROVIDER_UNAVAILABLE");
  try {
    const protectedSource = protectTranslation(source);
    const response = await fetcher("https://translation.googleapis.com/language/translate/v2", {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
      body: JSON.stringify({ q: protectedSource.text, target, format: "text", model: "nmt",
        ...(["en", "my", "th"].includes(source.language) ? { source: source.language } : {}) }),
    });
    if (response.status === 429) throw new TranslationError("QUOTA_EXCEEDED");
    if (!response.ok) throw new TranslationError("PROVIDER_FAILED");
    const reader = response.body?.getReader();
    if (!reader) throw new TranslationError("PROVIDER_FAILED");
    let size = 0;
    const chunks: Uint8Array[] = [];
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 64000) { await reader.cancel(); throw new TranslationError("PROVIDER_FAILED"); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const parsed = responseSchema.safeParse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
    if (!parsed.success) throw new TranslationError("PROVIDER_FAILED");
    return protectedSource.restore(parsed.data.data.translations[0].translatedText);
  } catch (error) {
    if (error instanceof TranslationError) throw error;
    throw new TranslationError("PROVIDER_FAILED");
  }
}
