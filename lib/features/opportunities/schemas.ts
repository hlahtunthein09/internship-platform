import { z } from "zod";

export function safeSourceUrl(value: string): string | null {
  if (!/^https?:\/\/[^/\s]/i.test(value) || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !!url.hostname && !url.username && !url.password && url.href.length <= 2000 ? url.href : null;
  } catch { return null; }
}
const text = (max: number) => z.string().trim().min(1).refine(value => Array.from(value).length <= max);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && value >= "1900-01-01";
});
export const opportunityInput = z.object({
  title: text(200), summary: text(2000), requirements: text(2000).optional(),
  sourceUrl: z.string().trim().max(2000).refine(value => safeSourceUrl(value) !== null),
  sourceDate: date.optional(), deadline: date.optional(), lastCheckedAt: date.optional(), companyId: z.uuid().optional(),
}).strict().refine(value => [value.sourceDate, value.lastCheckedAt].every(day => !day || day <= new Date().toISOString().slice(0, 10)),
  { message: "Reported source/check dates cannot be in the future." });
export const opportunitySearch = z.object({ q: z.string().trim().max(100).optional() }).strict();
export type OpportunityInput = z.infer<typeof opportunityInput>;
