import { z } from "zod";
const text = (max: number) => z.string().trim().min(1).refine(v => Array.from(v).length <= max);
const fields = { body: text(2000), originalLanguage: z.enum(["en", "my", "th", "unknown"]), isAnonymous: z.boolean(), displayName: text(100).optional() };
const attribution = (v: { isAnonymous: boolean; displayName?: string }) => v.isAnonymous ? v.displayName === undefined : !!v.displayName;
export const questionInput = z.object({ title: text(200), ...fields }).strict().refine(attribution);
export const replyInput = z.object(fields).strict().refine(attribution);
export type QuestionInput = z.infer<typeof questionInput>;
export type ReplyInput = z.infer<typeof replyInput>;
