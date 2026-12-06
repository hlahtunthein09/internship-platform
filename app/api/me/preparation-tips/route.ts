import { ownPreparationTips } from "@/lib/features/preparation/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";
export async function GET() { try { return contributionJson({ data: { items: await ownPreparationTips() } }); } catch (error) { return contributionError(error); } }
