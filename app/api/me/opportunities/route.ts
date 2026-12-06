import { ownOpportunities } from "@/lib/features/opportunities/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";
export async function GET() {
  try { return contributionJson({ data: { items: await ownOpportunities() } }); }
  catch (error) { return contributionError(error); }
}
