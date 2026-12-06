import { moderateOpportunity } from "@/lib/features/opportunities/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { return contributionJson({ data: await moderateOpportunity((await params).id, await mutationBody(request)) }); }
  catch (error) { return contributionError(error); }
}
