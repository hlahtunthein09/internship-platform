import { discussionDetail } from "@/lib/features/support/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { try { return contributionJson({ data: await discussionDetail((await params).id) }); } catch (error) { return contributionError(error); } }
