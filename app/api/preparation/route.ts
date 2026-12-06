import { preparationResources, listPreparationTips } from "@/lib/features/preparation/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";
export async function GET() { try { const [resources, tips] = await Promise.all([preparationResources(), listPreparationTips()]); return contributionJson({ data: { resources, tips } }); } catch (error) { return contributionError(error); } }
