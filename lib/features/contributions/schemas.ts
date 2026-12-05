import { z } from "zod";

const body = z.string().trim().refine(value => Array.from(value).length >= 1 && Array.from(value).length <= 2000);
export const statusSchema = z.enum(["pending", "approved", "rejected", "hidden"]);
export const submissionSchema = z.object({
  body,
  originalLanguage: z.enum(["en", "my", "th", "unknown"]),
  isAnonymous: z.boolean(),
  occurredPeriod: z.string().trim().max(40).optional(),
  displayName: z.string().trim().min(1).max(100).optional(),
}).strict().refine(value => value.isAnonymous || !!value.displayName, { message: "A public name is required for named attribution" });
export const moderationSchema = z.object({
  action: z.enum(["approve", "reject", "hide"]),
  expectedStatus: statusSchema,
  expectedVersion: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
}).strict();
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type ModerationInput = z.infer<typeof moderationSchema>;
export type SubmissionStatus = z.infer<typeof statusSchema>;
export function nextStatus(action: ModerationInput["action"], status: SubmissionStatus): SubmissionStatus | null {
  if (action === "approve" && status === "pending") return "approved";
  if (action === "reject" && status === "pending") return "rejected";
  if (action === "hide" && status === "approved") return "hidden";
  return null;
}
