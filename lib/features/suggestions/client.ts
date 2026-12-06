import { supportCall } from "../support/client";
import type { SuggestionInput, DecisionInput } from "./schemas";
import type { Suggestion, ReviewSuggestion, CompanyCandidate } from "./dto";
export const sendSuggestion = (input: SuggestionInput) => supportCall<{ id: string; status: "pending" }>("/api/company-suggestions", "POST", input);
export const readOwnSuggestions = () => supportCall<{ items: Suggestion[] }>("/api/me/company-suggestions");
export const readSuggestionQueue = (status: string) => supportCall<{ items: ReviewSuggestion[] }>(`/api/admin/company-suggestions?${new URLSearchParams({ status })}`);
export const searchSuggestionCompanies = (q: string) => supportCall<{ items: CompanyCandidate[] }>(`/api/admin/company-suggestions/companies?${new URLSearchParams({ q })}`);
export const decideSuggestion = (id: string, input: DecisionInput) => supportCall<{ id: string; status: string; resolvedCompanyId: string | null }>(`/api/admin/company-suggestions/${encodeURIComponent(id)}`, "PATCH", input);
