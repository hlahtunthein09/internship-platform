import { searchSuggestionCompanies } from "@/lib/features/suggestions/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { contributionJson } from "@/lib/features/contributions/http.server";
import { suggestionError } from "@/lib/features/suggestions/http.server";
export async function GET(request: Request) { try {
  const params = new URL(request.url).searchParams;
  if ([...params.keys()].some(key => key !== "q") || params.getAll("q").length > 1) throw new ContributionError("INVALID_INPUT");
  return contributionJson({ data: { items: await searchSuggestionCompanies(Object.fromEntries(params)) } });
} catch (error) { return suggestionError(error); } }
