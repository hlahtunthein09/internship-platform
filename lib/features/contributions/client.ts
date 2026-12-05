// UI-independent browser adapter. No auth identity/role input or privileged SDK.
import type { SubmissionInput, ModerationInput } from "./schemas";
import type { SubmissionDto } from "./dto";

export class ContributionApiError extends Error {
  constructor(public readonly code: string, message: string) { super(message); }
}
async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store",
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  const result = await response.json();
  if (!response.ok) throw new ContributionApiError(result.error?.code ?? "UNAVAILABLE", result.error?.message ?? "Unable to complete request.");
  return result.data;
}
export const submitContribution = (companyId: string, input: SubmissionInput) =>
  call<{ id: string; status: "pending" }>(`/api/companies/${encodeURIComponent(companyId)}/experiences`, "POST", input);
export const readOwnContributions = () => call<{ items: SubmissionDto[] }>("/api/me/experiences");
export const readModerationQueue = (status: string) => call<{ items: SubmissionDto[] }>(`/api/admin/experiences?${new URLSearchParams({ status })}`);
export const decideContribution = (id: string, input: ModerationInput) =>
  call<{ id: string; status: string; contentVersion: number }>(`/api/admin/experiences/${encodeURIComponent(id)}`, "PATCH", input);
