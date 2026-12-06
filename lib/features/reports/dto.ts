export interface ReportRow {
  id: string; target_type: string; target_id: string; reason_code: string; details: string | null; status: string;
}
export function toReport(row: ReportRow) {
  return { id: row.id, targetType: row.target_type, targetId: row.target_id, reasonCode: row.reason_code, details: row.details, status: row.status };
}
export type SafeReport = ReturnType<typeof toReport>;
export interface ReviewReport extends SafeReport { target: { title: string | null; body: string; status: string; discussionId: string | null } | null; }
