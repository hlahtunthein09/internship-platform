import { decideSuggestion } from "@/lib/features/suggestions/service.server";
import { contributionJson, mutationBody } from "@/lib/features/contributions/http.server";
import { suggestionError } from "@/lib/features/suggestions/http.server";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { try { return contributionJson({ data: await decideSuggestion((await params).id, await mutationBody(request)) }); } catch (error) { return suggestionError(error); } }
