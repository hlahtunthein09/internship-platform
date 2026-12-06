import "server-only";
import { z } from "zod";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { ContributionError, requireActor, requireAdmin } from "@/lib/features/contributions/service.server";
import { suggestionInput, decisionInput, suggestionStatus } from "./schemas";
import { toSuggestion, type CompanyCandidate } from "./dto";
const COLUMNS = "id,name,location,website_url,status,content_version,resolved_company_id";
export class SuggestionDuplicateError extends Error { constructor() { super("DUPLICATE"); } }
function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new ContributionError("INVALID_INPUT");
  return result.data;
}
export async function submitSuggestion(input: unknown) {
  const actor = await requireActor(), value = parse(suggestionInput, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_company_suggestion", {
    p_actor: actor, p_name: value.name, p_location: value.location, p_website: value.websiteUrl ?? null,
  });
  if (error || !data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "pending" as const };
}
export async function ownSuggestions(id?: unknown) {
  const actor = await requireActor(), selected = id === undefined ? undefined : parse(z.uuid(), id);
  let query = createPrivilegedClient().from("company_suggestion_feedback").select(COLUMNS).eq("author_id", actor);
  if (selected) query = query.eq("id", selected);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  if (selected && !data?.length) throw new ContributionError("NOT_FOUND");
  return (data ?? []).map(toSuggestion);
}
type CandidateRow = { id: string; name: string; location: string; is_published: boolean };
function toCandidate(row: CandidateRow): CompanyCandidate {
  return { id: row.id, name: row.name, location: row.location, isPublished: row.is_published };
}
export async function suggestionQueue(status: unknown = "pending") {
  await requireAdmin();
  const selected = parse(suggestionStatus, status), db = createPrivilegedClient();
  const { data, error } = await db.from("company_suggestions").select(COLUMNS).eq("status", selected).order("created_at").order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return Promise.all((data ?? []).map(async row => {
    const { data: matches, error: matchError } = await db.rpc("company_suggestion_matches", { p_id: row.id });
    if (matchError) throw new ContributionError("UNAVAILABLE");
    return { ...toSuggestion(row), matches: (matches ?? []).map(toCandidate) };
  }));
}
export async function searchSuggestionCompanies(input: unknown) {
  await requireAdmin();
  const value = parse(z.object({ q: z.string().trim().min(1).max(100) }).strict(), input);
  const { data, error } = await createPrivilegedClient().from("companies").select("id,name,location,is_published")
    .ilike("name", `%${value.q.replace(/[\\%_]/g, "\\$&")}%`).order("name").order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(toCandidate);
}
export async function decideSuggestion(id: unknown, input: unknown) {
  const actor = await requireAdmin(), selected = parse(z.uuid(), id), value = parse(decisionInput, input);
  const { data, error } = await createPrivilegedClient().rpc("decide_company_suggestion", {
    p_actor: actor, p_id: selected, p_action: value.action, p_expected_version: value.expectedVersion,
    p_company: value.action === "link" ? value.companyId : null,
    p_industry: value.action === "create" ? value.industry : null,
    p_summary: value.action === "create" ? value.summary : null,
    p_source: value.action === "create" ? value.sourceUrl ?? null : null,
  });
  if (error?.code === "23505") throw new SuggestionDuplicateError();
  if (error) throw new ContributionError(error.code === "42501" ? "FORBIDDEN" : error.code === "40001" ? "CONFLICT" : error.code === "P0002" ? "NOT_FOUND" : error.code === "22023" ? "INVALID_INPUT" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("CONFLICT");
  return { id: data[0].id as string, status: data[0].status as string, resolvedCompanyId: data[0].resolved_company_id as string | null };
}
