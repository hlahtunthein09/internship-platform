import { ownSuggestions } from "@/lib/features/suggestions/service.server";
import { contributionJson } from "@/lib/features/contributions/http.server";
import { suggestionError } from "@/lib/features/suggestions/http.server";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { try { return contributionJson({ data: (await ownSuggestions((await params).id))[0] }); } catch (error) { return suggestionError(error); } }
