import { supportCall } from "../support/client";
import type { ReportInput, ReviewInput } from "./schemas";
import type { ReviewReport, SafeReport } from "./dto";
export const sendReport = (input: ReportInput) => supportCall<{ id: string; status: "open" }>("/api/reports", "POST", input);
export const readReports = () => supportCall<{ items: SafeReport[] }>("/api/me/reports");
export const readReportQueue = (status: string) => supportCall<{ items: ReviewReport[] }>(`/api/admin/reports?${new URLSearchParams({ status })}`);
export const decideReport = (id: string, input: ReviewInput) => supportCall<{ id: string; status: string }>(`/api/admin/reports/${encodeURIComponent(id)}`, "PATCH", input);
