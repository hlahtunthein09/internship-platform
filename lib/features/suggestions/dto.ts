export interface SuggestionRow {
  id: string; name: string; location: string; website_url: string | null; status: string; content_version: number; resolved_company_id: string | null;
}
export function toSuggestion(row: SuggestionRow) {
  return { id: row.id, name: row.name, location: row.location, websiteUrl: row.website_url, status: row.status,
    contentVersion: row.content_version, resolvedCompanyId: row.resolved_company_id };
}
export type Suggestion = ReturnType<typeof toSuggestion>;
export interface CompanyCandidate { id: string; name: string; location: string; isPublished: boolean; }
export interface ReviewSuggestion extends Suggestion { matches: CompanyCandidate[]; }
