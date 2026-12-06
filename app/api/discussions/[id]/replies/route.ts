import { submitSupportPost } from "@/lib/features/support/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { try { return contributionJson({ data: await submitSupportPost(await mutationBody(request), (await params).id) }, 201); } catch (error) { return contributionError(error); } }
