import "server-only";
import { z } from "zod";
import { connection } from "next/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { moderationSchema, statusSchema, nextStatus } from "@/lib/features/contributions/schemas";
import { opportunityInput, opportunitySearch, safeSourceUrl } from "./schemas";
import { toPublicOpportunity, toManagedOpportunity } from "./dto";

const PUBLIC_COLUMNS = "id,company_id,title,summary,requirements,source_url,source_date,deadline,last_checked_at";
const MANAGED_COLUMNS = `${PUBLIC_COLUMNS},status,content_version`;
function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const value = schema.safeParse(input);
  if (!value.success) throw new ContributionError("INVALID_INPUT");
  return value.data;
}
async function adminActor() {
  const actor = await requireActor();
  const { data, error } = await createPrivilegedClient().from("admin_memberships").select("user_id").eq("user_id", actor).maybeSingle();
  if (error) throw new ContributionError("UNAVAILABLE");
  if (!data) throw new ContributionError("FORBIDDEN");
  return actor;
}
export async function listOpportunities(input: unknown = {}) {
  const filters = parse(opportunitySearch, input);
  await connection();
  // View enforces approved status and nullable/published company in one snapshot.
  let query = createPrivilegedClient().from("public_opportunities").select(PUBLIC_COLUMNS);
  if (filters.q) query = query.ilike("title", `%${filters.q.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(row => toPublicOpportunity(row));
}
export async function getOpportunity(input: unknown) {
  const id = parse(z.uuid(), input);
  await connection();
  // The same view and projection as the list: approved and no unpublished parent.
  const { data, error } = await createPrivilegedClient().from("public_opportunities")
    .select(PUBLIC_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new ContributionError("UNAVAILABLE");
  return data ? toPublicOpportunity(data) : null;
}
export async function submitOpportunity(input: unknown) {
  const actor = await requireActor();
  const value = parse(opportunityInput, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_opportunity", {
    p_actor: actor, p_company: value.companyId ?? null, p_title: value.title, p_summary: value.summary,
    p_requirements: value.requirements ?? null, p_source_url: safeSourceUrl(value.sourceUrl),
    p_source_date: value.sourceDate ?? null, p_deadline: value.deadline ?? null, p_last_checked_at: value.lastCheckedAt ?? null,
  });
  if (error) throw new ContributionError(error.code === "P0002" ? "NOT_FOUND" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "pending" as const };
}
export async function ownOpportunities(id?: unknown) {
  const actor = await requireActor();
  const selected = id === undefined ? undefined : parse(z.uuid(), id);
  let query = createPrivilegedClient().from("opportunities").select(MANAGED_COLUMNS).eq("author_id", actor);
  if (selected) query = query.eq("id", selected);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  if (selected && !data?.length) throw new ContributionError("NOT_FOUND");
  return (data ?? []).map(toManagedOpportunity);
}
export async function opportunityQueue(status: unknown = "pending") {
  await adminActor();
  const value = parse(statusSchema, status);
  const { data, error } = await createPrivilegedClient().from("opportunities").select(MANAGED_COLUMNS)
    .eq("status", value).order("created_at").order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(toManagedOpportunity);
}
export async function moderateOpportunity(id: unknown, input: unknown) {
  const actor = await adminActor();
  const selected = parse(z.uuid(), id), value = parse(moderationSchema, input);
  if (!nextStatus(value.action, value.expectedStatus)) throw new ContributionError("CONFLICT");
  const { data, error } = await createPrivilegedClient().rpc("moderate_opportunity", {
    p_actor: actor, p_id: selected, p_action: value.action, p_expected_status: value.expectedStatus, p_expected_version: value.expectedVersion,
  });
  if (error) throw new ContributionError(error.code === "42501" ? "FORBIDDEN" : error.code === "40001" ? "CONFLICT" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("CONFLICT");
  return { id: data[0].id as string, status: data[0].status as string, contentVersion: data[0].content_version as number };
}
