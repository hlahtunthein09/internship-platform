import { listDiscussions, submitSupportPost } from "@/lib/features/support/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function GET() { try { return contributionJson({ data: { items: await listDiscussions() } }); } catch (error) { return contributionError(error); } }
export async function POST(request: Request) { try { return contributionJson({ data: await submitSupportPost(await mutationBody(request)) }, 201); } catch (error) { return contributionError(error); } }
