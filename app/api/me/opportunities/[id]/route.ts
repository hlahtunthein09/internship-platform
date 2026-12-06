import { ownOpportunities } from "@/lib/features/opportunities/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { return contributionJson({ data: (await ownOpportunities((await params).id))[0] }); }
  catch (error) { return contributionError(error); }
}
