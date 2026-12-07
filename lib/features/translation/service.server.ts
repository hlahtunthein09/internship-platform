import "server-only";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { PROVIDER_VERSION, TranslationError } from "./contracts";
import type { TranslationSource, TranslationStore } from "./contracts";
import { translatePublic } from "./engine";
import { googleTranslate } from "./google";
import { protectTranslation } from "./protection";
import { z } from "zod";

const sourceSchema = z.object({ id: z.uuid(), body: z.string().min(1).max(4000), language: z.enum(["en","my","th","unknown"]),
  version: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER), contentType: z.enum(["experience","opportunity","question","reply","tip","company","resource"]),
  field: z.enum(["body","title","summary","requirements","description","industry"]), fingerprint: z.string().regex(/^[0-9a-f]{64}$/),
  textFingerprint: z.string().regex(/^[0-9a-f]{64}$/), protectedValues: z.array(z.string().min(1).max(200)).max(2000) });

export function translationStore(): TranslationStore {
  const client = createPrivilegedClient();
  return {
    async reserve(kind, amount) {
      const { data, error } = await client.rpc("reserve_translation_budget", { p_kind: kind, p_amount: amount });
      if (error) throw new TranslationError("UNAVAILABLE");
      return data === true;
    },
    async source(id, type = "experience", field = "body") {
      const { data, error } = await client.rpc("read_public_translation_source", { p_type: type, p_id: id, p_field: field });
      if (error) throw new TranslationError("UNAVAILABLE");
      if (!data) return null;
      const parsed = sourceSchema.safeParse(data);
      if (!parsed.success || parsed.data.id !== id || parsed.data.contentType !== type || parsed.data.field !== field) throw new TranslationError("UNAVAILABLE");
      return parsed.data as TranslationSource;
    },
    async cached(source, target) {
      // Preserve and reuse safe legacy evidence without converting/deleting it.
      // Sources requiring token protection use the extended cache only.
      if (source.contentType === "experience" && source.field === "body" && protectTranslation(source).protectedCount === 0) {
        const legacy = await client.from("translations").select("translated_text")
          .eq("content_type", "experience").eq("content_id", source.id).eq("content_version", source.version)
          .eq("target_language", target).eq("provider_version", PROVIDER_VERSION).maybeSingle();
        if (legacy.error) throw new TranslationError("CACHE_FAILED");
        if (legacy.data) return legacy.data.translated_text;
      }
      const { data, error } = await client.from("public_content_translations").select("translated_text")
        .eq("content_type", source.contentType!).eq("content_id", source.id).eq("field", source.field!)
        .eq("source_version", source.version).eq("source_fingerprint", source.fingerprint!)
        .eq("target_language", target).eq("provider_version", PROVIDER_VERSION).maybeSingle();
      if (error) throw new TranslationError("CACHE_FAILED");
      return data?.translated_text ?? null;
    },
    async save(source, target, text) {
      const { data, error } = await client.rpc("store_public_content_translation", {
        p_type: source.contentType!, p_id: source.id, p_field: source.field!, p_fingerprint: source.fingerprint!,
        p_version: source.version, p_target: target, p_text: text,
      });
      if (error) throw new TranslationError("CACHE_FAILED");
      return data as string | null;
    },
  };
}
export async function translatePublicContent(input: unknown) {
  const key = process.env.GOOGLE_TRANSLATION_API_KEY ?? "";
  return translatePublic(input, translationStore(), {
    configured: () => process.env.GOOGLE_TRANSLATION_ENABLED === "true" && !!key && !/^(your-|placeholder|replace|example)/i.test(key),
    characters: source => Array.from(protectTranslation(source).text).length,
    translate: (source, target) => googleTranslate(source, target, key),
  });
}
