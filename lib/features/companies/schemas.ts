import { z } from "zod";

export const companyIdSchema = z.uuid();
export const companySearchSchema = z.object({
  q: z.string().trim().max(100).optional(),
}).strict();

export type CompanySearchParams = z.infer<typeof companySearchSchema>;
