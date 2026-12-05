import { submitExperience } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const input = await mutationBody(request);
    return contributionJson({ data: await submitExperience((await params).id, input) }, 201);
  } catch (error) { return contributionError(error); }
}
