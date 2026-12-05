import { z } from "zod";

export const RESOURCE_CATEGORIES = [
  "job-board",
  "preparation",
  "guide",
  "networking",
] as const;

export const resourceSearchSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search query too long")
    .optional()
    .catch(undefined),
  category: z
    .enum(RESOURCE_CATEGORIES)
    .optional()
    .catch(undefined),
});

export type ResourceSearchParams = z.infer<typeof resourceSearchSchema>;
