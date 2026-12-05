import { z } from "zod";

export const translationInput = z.object({ contentType: z.literal("experience"), contentId: z.uuid(),
  targetLanguage: z.enum(["en", "my", "th"]) }).strict();
export type TargetLanguage = z.infer<typeof translationInput>["targetLanguage"];
export const PROVIDER_VERSION = "google-basic-v2-nmt-v1";
export type TranslationCode = "INVALID_INPUT" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "QUOTA_EXCEEDED" |
  "PROVIDER_UNAVAILABLE" | "PROVIDER_FAILED" | "CACHE_FAILED" | "UNAVAILABLE";
export class TranslationError extends Error {
  readonly code: TranslationCode;
  constructor(code: TranslationCode) { super(code); this.code = code; }
}
export interface TranslationSource { id: string; body: string; language: string; version: number }
export interface TranslationResult {
  contentId: string; contentVersion: number; originalLanguage: string; targetLanguage: TargetLanguage;
  text: string; isOriginal: boolean; fromCache: boolean; provider: "Google Cloud Translation Basic v2" | null;
}
export interface TranslationStore {
  reserve(kind: "request" | "characters", amount: number): Promise<boolean>;
  source(id: string): Promise<TranslationSource | null>;
  cached(source: TranslationSource, target: TargetLanguage): Promise<string | null>;
  save(source: TranslationSource, target: TargetLanguage, text: string): Promise<string | null>;
}
export interface TranslationProvider {
  configured(): boolean;
  translate(source: TranslationSource, target: TargetLanguage): Promise<string>;
}
