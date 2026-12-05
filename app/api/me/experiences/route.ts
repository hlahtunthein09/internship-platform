import { ownSubmissions } from "@/lib/features/contributions/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";

export async function GET() {
  try { return contributionJson({ data: { items: await ownSubmissions() } }); }
  catch (error) { return contributionError(error); }
}
