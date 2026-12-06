import { listSupportResources } from "@/lib/features/support-resources/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(key => !["q", "kind"].includes(key)) || ["q", "kind"].some(key => params.getAll(key).length > 1)) throw new ContributionError("INVALID_INPUT");
    return contributionJson({ data: await listSupportResources(Object.fromEntries(params)) });
  } catch (error) { return contributionError(error); }
}
