import { ownReports } from "@/lib/features/reports/service.server";
import { contributionJson, contributionError } from "@/lib/features/contributions/http.server";

export async function GET() { try { return contributionJson({ data: { items: await ownReports() } }); } catch (error) { return contributionError(error); } }
