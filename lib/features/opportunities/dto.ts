import { safeSourceUrl } from "./schemas.ts";

export interface OpportunityRow {
  id: string; company_id: string | null; title: string; summary: string; requirements: string | null;
  source_url: string; source_date: string | null; deadline: string | null; last_checked_at: string | null;
}
export interface ManagedOpportunityRow extends OpportunityRow { status: string; content_version: number; }
export function toPublicOpportunity(row: OpportunityRow, today = new Date().toISOString().slice(0, 10)) {
  return {
    id: row.id, companyId: row.company_id, title: row.title, summary: row.summary, requirements: row.requirements,
    sourceUrl: safeSourceUrl(row.source_url), sourceDate: row.source_date, deadline: row.deadline, lastCheckedAt: row.last_checked_at,
    deadlineState: !row.deadline ? "unknown" as const : row.deadline < today ? "expired" as const : row.deadline === today ? "today" as const : "future" as const,
    freshness: row.last_checked_at ? "community-reported" as const : "unknown" as const,
    sourceType: "community-shared" as const,
  };
}
export function toManagedOpportunity(row: ManagedOpportunityRow) {
  return { ...toPublicOpportunity(row), status: row.status, contentVersion: row.content_version };
}
export type PublicOpportunity = ReturnType<typeof toPublicOpportunity>;
export type ManagedOpportunity = ReturnType<typeof toManagedOpportunity>;
