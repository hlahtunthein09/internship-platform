import { ContributionError, moderationQueue } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";

export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams;
    if ([...query.keys()].some(key => key !== "status") || query.getAll("status").length > 1) {
      throw new ContributionError("INVALID_INPUT");
    }
    return contributionJson({ data: { items: await moderationQueue(query.get("status") ?? "pending") } });
  } catch (error) { return contributionError(error); }
}
