import { submitReport } from "@/lib/features/reports/service.server";
import { contributionJson, contributionError, mutationBody } from "@/lib/features/contributions/http.server";

export async function POST(request: Request) { try { return contributionJson({ data: await submitReport(await mutationBody(request)) }, 201); } catch (error) { return contributionError(error); } }
