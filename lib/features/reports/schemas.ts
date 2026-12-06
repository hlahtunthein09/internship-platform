import { z } from "zod";
export const targetType = z.enum(["discussion", "reply", "opportunity", "preparation_tip"]);
export const reportStatus = z.enum(["open", "dismissed", "hidden"]);
export const reportInput = z.object({ targetType, targetId: z.uuid(), reasonCode: z.enum(["harassment", "privacy", "unsafe", "spam", "other"]),
  details: z.string().trim().min(1).refine(v => Array.from(v).length <= 1000).optional() }).strict();
export const reviewInput = z.object({ action: z.enum(["hide", "dismiss"]), expectedStatus: z.literal("open") }).strict();
export type ReportInput = z.infer<typeof reportInput>;
export type ReviewInput = z.infer<typeof reviewInput>;
