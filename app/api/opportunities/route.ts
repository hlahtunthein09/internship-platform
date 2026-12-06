import { listOpportunities, submitOpportunity } from "@/lib/features/opportunities/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(key => key !== "q") || params.getAll("q").length > 1) throw new ContributionError("INVALID_INPUT");
    return contributionJson({ data: { items: await listOpportunities(Object.fromEntries(params)) } });
  } catch (error) { return contributionError(error); }
}
export async function POST(request: Request) {
  try { return contributionJson({ data: await submitOpportunity(await mutationBody(request)) }, 201); }
  catch (error) { return contributionError(error); }
}
