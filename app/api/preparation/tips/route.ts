import { submitPreparationTip } from "@/lib/features/preparation/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";
export async function POST(request: Request) { try { return contributionJson({ data: await submitPreparationTip(await mutationBody(request)) }, 201); } catch (error) { return contributionError(error); } }
