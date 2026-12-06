import { ownSuggestions } from "@/lib/features/suggestions/service.server";
import { contributionJson } from "@/lib/features/contributions/http.server";
import { suggestionError } from "@/lib/features/suggestions/http.server";
export async function GET() { try { return contributionJson({ data: { items: await ownSuggestions() } }); } catch (error) { return suggestionError(error); } }
