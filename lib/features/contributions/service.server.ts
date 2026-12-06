import "server-only";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { submissionSchema, moderationSchema, statusSchema, nextStatus } from "./schemas";
import { toSubmissionDto } from "./dto";

type Code = "INVALID_INPUT" | "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "UNAVAILABLE";
export class ContributionError extends Error {
  constructor(public readonly code: Code) { super(code); }
}
const COLUMNS = "id,company_id,body,original_language,occurred_period,is_anonymous,public_author_name,content_version,status";
function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new ContributionError("INVALID_INPUT");
  return result.data;
}
export async function requireActor() {
  const auth = await createClient();
  const { data, error } = await auth.auth.getUser();
  if (error || !data.user) throw new ContributionError("UNAUTHENTICATED");
  return data.user.id;
}
export async function requireAdmin() {
  const actor = await requireActor();
  const { data, error } = await createPrivilegedClient().from("admin_memberships")
    .select("user_id").eq("user_id", actor).maybeSingle();
  if (error) throw new ContributionError("UNAVAILABLE");
  if (!data) throw new ContributionError("FORBIDDEN");
  return actor;
}
export async function submitExperience(companyId: unknown, input: unknown) {
  const actor = await requireActor();
  const company = parse(z.uuid(), companyId);
  const value = parse(submissionSchema, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_experience", {
    p_actor: actor, p_company: company, p_body: value.body, p_language: value.originalLanguage,
    p_anonymous: value.isAnonymous, p_period: value.occurredPeriod ?? null, p_display_name: value.displayName ?? null,
  });
  if (error) throw new ContributionError(error.code === "P0002" ? "NOT_FOUND" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "pending" as const };
}
export async function ownSubmissions(id?: unknown) {
  const actor = await requireActor();
  const selectedId = id === undefined ? undefined : parse(z.uuid(), id);
  let query = createPrivilegedClient().from("experiences").select(COLUMNS).eq("author_id", actor);
  if (selectedId) query = query.eq("id", selectedId);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  if (selectedId && !data?.length) throw new ContributionError("NOT_FOUND");
  return (data ?? []).map(toSubmissionDto);
}
export async function moderationQueue(input: unknown) {
  await requireAdmin();
  const status = parse(statusSchema, input);
  const { data, error } = await createPrivilegedClient().from("experiences").select(COLUMNS)
    .eq("status", status).order("created_at").order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(toSubmissionDto);
}
export async function moderateExperience(id: unknown, input: unknown) {
  const actor = await requireAdmin();
  const experienceId = parse(z.uuid(), id);
  const value = parse(moderationSchema, input);
  if (!nextStatus(value.action, value.expectedStatus)) throw new ContributionError("CONFLICT");
  const { data, error } = await createPrivilegedClient().rpc("moderate_experience", {
    p_actor: actor, p_id: experienceId, p_action: value.action,
    p_expected_status: value.expectedStatus, p_expected_version: value.expectedVersion,
  });
  if (error) throw new ContributionError(error.code === "40001" ? "CONFLICT" : error.code === "42501" ? "FORBIDDEN" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("CONFLICT");
  return { id: data[0].id as string, status: data[0].status as string, contentVersion: data[0].content_version as number };
}
