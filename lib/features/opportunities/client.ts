// UI-independent adapter. Verified identity and all authorization stay on server.
import type { OpportunityInput } from "./schemas";
import type { ManagedOpportunity } from "./dto";
import type { ModerationInput } from "../contributions/schemas";
export class OpportunityApiError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}
async function call<T>(path: string, method = "GET", input?: unknown): Promise<T> {
  try {
    const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store",
      ...(input === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }) });
    const result = await response.json();
    if (!response.ok) throw new OpportunityApiError(result.error?.code ?? "UNAVAILABLE");
    return result.data;
  } catch (error) {
    if (error instanceof OpportunityApiError) throw error;
    throw new OpportunityApiError("UNAVAILABLE");
  }
}
export const submitOpportunity = (input: OpportunityInput) => call<{ id: string; status: "pending" }>("/api/opportunities", "POST", input);
export const readOwnOpportunities = () => call<{ items: ManagedOpportunity[] }>("/api/me/opportunities");
export const readOpportunityQueue = (status: string) => call<{ items: ManagedOpportunity[] }>(`/api/admin/opportunities?${new URLSearchParams({ status })}`);
export const decideOpportunity = (id: string, input: ModerationInput) => call<{ id: string; status: string; contentVersion: number }>(`/api/admin/opportunities/${encodeURIComponent(id)}`, "PATCH", input);
