import { submitSuggestion } from "@/lib/features/suggestions/service.server";
import { contributionJson, mutationBody } from "@/lib/features/contributions/http.server";
import { suggestionError } from "@/lib/features/suggestions/http.server";
export async function POST(request: Request) { try { return contributionJson({ data: await submitSuggestion(await mutationBody(request)) }, 201); } catch (error) { return suggestionError(error); } }
