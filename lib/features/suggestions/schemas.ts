import { z } from "zod";
import { safeSourceUrl } from "../opportunities/schemas.ts";
const text = (max: number) => z.string().trim().min(1).refine(v => Array.from(v).length <= max);
const url = z.string().trim().max(2000).refine(v => safeSourceUrl(v) !== null).transform(v => safeSourceUrl(v)!);
export const suggestionInput = z.object({ name: text(200), location: text(200), websiteUrl: url.optional() }).strict();
const expected = { expectedStatus: z.literal("pending"), expectedVersion: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER) };
export const decisionInput = z.discriminatedUnion("action", [
  z.object({ ...expected, action: z.literal("create"), industry: text(100), summary: text(2000), sourceUrl: url.optional() }).strict(),
  z.object({ ...expected, action: z.literal("link"), companyId: z.uuid() }).strict(),
  z.object({ ...expected, action: z.literal("reject") }).strict(),
]);
export const suggestionStatus = z.enum(["pending", "approved", "rejected"]);
export type SuggestionInput = z.infer<typeof suggestionInput>;
export type DecisionInput = z.infer<typeof decisionInput>;
