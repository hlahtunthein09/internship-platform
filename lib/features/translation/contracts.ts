import { z } from "zod";

export const TRANSLATABLE_FIELDS = {
  experience: { body: 2000 }, opportunity: { title: 200, summary: 2000, requirements: 2000 },
  question: { title: 200, body: 2000 }, reply: { body: 2000 }, tip: { body: 2000 },
  company: { summary: 2000, industry: 100 }, resource: { title: 200, description: 2000 },
} as const;
export type ContentType = keyof typeof TRANSLATABLE_FIELDS;
export type TranslationField = "body" | "title" | "summary" | "requirements" | "description" | "industry";
export const translationInput = z.object({ contentType: z.enum(["experience", "opportunity", "question", "reply", "tip", "company", "resource"]), contentId: z.uuid(),
  field: z.enum(["body", "title", "summary", "requirements", "description", "industry"]).optional(), targetLanguage: z.enum(["en", "my", "th"]) }).strict().refine(value =>
    value.field ? Object.hasOwn(TRANSLATABLE_FIELDS[value.contentType], value.field) : value.contentType === "experience");
export type TargetLanguage = z.infer<typeof translationInput>["targetLanguage"];
export const PROVIDER_VERSION = "google-basic-v2-nmt-v1";
export type TranslationCode = "INVALID_INPUT" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "QUOTA_EXCEEDED" |
  "PROVIDER_UNAVAILABLE" | "PROVIDER_FAILED" | "CACHE_FAILED" | "UNAVAILABLE";
export class TranslationError extends Error {
  readonly code: TranslationCode;
  constructor(code: TranslationCode) { super(code); this.code = code; }
}
export interface TranslationSource { id: string; body: string; language: string; version: number; contentType?: ContentType; field?: TranslationField; fingerprint?: string; textFingerprint?: string; protectedValues?: string[] }
export interface TranslationResult {
  contentType?: ContentType; field?: TranslationField; sourceFingerprint?: string; textFingerprint?: string;
  contentId: string; contentVersion: number; originalLanguage: string; targetLanguage: TargetLanguage;
  text: string; isOriginal: boolean; fromCache: boolean; provider: "Google Cloud Translation Basic v2" | null;
}
export interface TranslationStore {
  reserve(kind: "request" | "characters", amount: number): Promise<boolean>;
  source(id: string, type?: ContentType, field?: TranslationField): Promise<TranslationSource | null>;
  cached(source: TranslationSource, target: TargetLanguage): Promise<string | null>;
  save(source: TranslationSource, target: TargetLanguage, text: string): Promise<string | null>;
}
export interface TranslationProvider {
  configured(): boolean;
  characters?(source: TranslationSource): number;
  translate(source: TranslationSource, target: TargetLanguage): Promise<string>;
}
