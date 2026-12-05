export interface SubmissionRow {
  id: string; company_id: string; body: string; original_language: string;
  occurred_period: string | null; is_anonymous: boolean; public_author_name: string | null;
  content_version: number; status: string;
}
export function toSubmissionDto(row: SubmissionRow) {
  return {
    id: row.id, companyId: row.company_id, body: row.body, originalLanguage: row.original_language,
    occurredPeriod: row.occurred_period, isAnonymous: row.is_anonymous,
    publicAuthorName: row.is_anonymous ? "Anonymous Student" : row.public_author_name,
    contentVersion: row.content_version, status: row.status,
  };
}
export type SubmissionDto = ReturnType<typeof toSubmissionDto>;
