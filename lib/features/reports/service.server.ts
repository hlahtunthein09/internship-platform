import "server-only";
import { z } from "zod";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { requireActor, requireAdmin, ContributionError } from "@/lib/features/contributions/service.server";
import { parseSupport } from "@/lib/features/support/service.server";
import { reportInput, reportStatus, reviewInput } from "./schemas";
import { toReport, type ReviewReport } from "./dto";
const COLUMNS = "id,target_type,target_id,reason_code,details,status";
export async function submitReport(input: unknown) {
  const actor = await requireActor(), value = parseSupport(reportInput, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_content_report", {
    p_actor: actor, p_type: value.targetType, p_target: value.targetId, p_reason: value.reasonCode, p_details: value.details ?? null,
  });
  if (error) throw new ContributionError(error.code === "P0002" ? "NOT_FOUND" : error.code === "23505" ? "CONFLICT" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "open" as const };
}
export async function ownReports(id?: unknown) {
  const actor = await requireActor(), selected = id === undefined ? undefined : parseSupport(z.uuid(), id);
  let query = createPrivilegedClient().from("reports").select(COLUMNS).eq("reporter_id", actor);
  if (selected) query = query.eq("id", selected);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  if (selected && !data?.length) throw new ContributionError("NOT_FOUND");
  return (data ?? []).map(toReport);
}
export async function reportQueue(status: unknown = "open"): Promise<ReviewReport[]> {
  await requireAdmin();
  const selected = parseSupport(reportStatus, status), db = createPrivilegedClient();
  const { data, error } = await db.from("reports").select(COLUMNS).eq("status", selected).order("created_at").order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return Promise.all((data ?? []).map(async row => {
    // Admin-only target preview includes hidden content for review, no private author mapping.
    const table = row.target_type === "discussion" ? "discussions" : row.target_type === "reply" ? "replies" : row.target_type === "preparation_tip" ? "preparation_tips" : "opportunities";
    const fields = table === "opportunities" ? "title,summary,status" : table === "discussions" ? "title,body,status" : table === "replies" ? "body,status,discussion_id" : "body,status";
    const { data: target, error: targetError } = await db.from(table).select(fields).eq("id", row.target_id).maybeSingle();
    if (targetError) throw new ContributionError("UNAVAILABLE");
    const item = target as unknown as { title?: string; body?: string; summary?: string; status: string; discussion_id?: string } | null;
    return { ...toReport(row), target: item ? { title: item.title ?? null, body: item.body ?? item.summary ?? "", status: item.status, discussionId: item.discussion_id ?? null } : null };
  }));
}
export async function reviewReport(id: unknown, input: unknown) {
  const actor = await requireAdmin(), selected = parseSupport(z.uuid(), id), value = parseSupport(reviewInput, input);
  const { data, error } = await createPrivilegedClient().rpc("review_content_report", { p_actor: actor, p_id: selected, p_action: value.action });
  if (error) throw new ContributionError(error.code === "42501" ? "FORBIDDEN" : error.code === "40001" ? "CONFLICT" : error.code === "P0002" ? "NOT_FOUND" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("CONFLICT");
  return { id: data[0].id as string, status: data[0].status as string };
}
