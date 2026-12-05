import "server-only";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { PROVIDER_VERSION, TranslationError } from "./contracts";
import type { TranslationSource, TranslationStore } from "./contracts";
import { translatePublic } from "./engine";
import { googleTranslate } from "./google";

export function translationStore(): TranslationStore {
  const client = createPrivilegedClient();
  return {
    async reserve(kind, amount) {
      const { data, error } = await client.rpc("reserve_translation_budget", { p_kind: kind, p_amount: amount });
      if (error) throw new TranslationError("UNAVAILABLE");
      return data === true;
    },
    async source(id) {
      const { data, error } = await client.from("experiences")
        .select("id,body,original_language,content_version,companies!inner(id)")
        .eq("id", id).eq("status", "approved").eq("companies.is_published", true).maybeSingle();
      if (error) throw new TranslationError("UNAVAILABLE");
      if (!data) return null;
      return { id: data.id, body: data.body, language: data.original_language, version: data.content_version } as TranslationSource;
    },
    async cached(source, target) {
      const { data, error } = await client.from("translations").select("translated_text")
        .eq("content_type", "experience").eq("content_id", source.id).eq("content_version", source.version)
        .eq("target_language", target).eq("provider_version", PROVIDER_VERSION).maybeSingle();
      if (error) throw new TranslationError("CACHE_FAILED");
      return data?.translated_text ?? null;
    },
    async save(source, target, text) {
      const { data, error } = await client.rpc("store_experience_translation", {
        p_id: source.id, p_version: source.version, p_target: target, p_text: text,
      });
      if (error) throw new TranslationError("CACHE_FAILED");
      return data as string | null;
    },
  };
}
export async function translateExperience(input: unknown) {
  const key = process.env.GOOGLE_TRANSLATION_API_KEY ?? "";
  return translatePublic(input, translationStore(), {
    configured: () => process.env.GOOGLE_TRANSLATION_ENABLED === "true" && !!key && !/^(your-|placeholder|replace|example)/i.test(key),
    translate: (source, target) => googleTranslate(source, target, key),
  });
}
