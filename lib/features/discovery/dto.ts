/**
 * Public DTO for discovery resources.
 * Only display-safe fields. No internal metadata, no raw DB rows.
 */

export type ResourceCategory = "job-board" | "preparation" | "guide" | "networking";

export interface ResourceDto {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  sourceUrl: string;
  sourceCheckedAt: string | null;
  supportKind?: "guideline" | "contact" | "external" | null;
}

export interface ResourceListResult {
  items: ResourceDto[];
  total: number;
}
