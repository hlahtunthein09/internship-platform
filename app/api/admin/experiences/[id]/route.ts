import { moderateExperience } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const input = await mutationBody(request);
    return contributionJson({ data: await moderateExperience((await params).id, input) });
  } catch (error) { return contributionError(error); }
}
