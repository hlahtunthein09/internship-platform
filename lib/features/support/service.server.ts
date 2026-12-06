import "server-only";
import { z } from "zod";
import { connection } from "next/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { questionInput, replyInput } from "./schemas";
import { toPublicPost, type PublicPostRow } from "./dto";

const COLUMNS = "id,title,body,original_language,is_anonymous,public_author_name";
export function parseSupport<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new ContributionError("INVALID_INPUT");
  return result.data;
}
export async function listDiscussions() {
  await connection();
  const { data, error } = await createPrivilegedClient().from("public_discussions").select(COLUMNS)
    .order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(toPublicPost);
}
export async function discussionDetail(id: unknown) {
  const selected = parseSupport(z.uuid(), id);
  await connection();
  const { data, error } = await createPrivilegedClient().rpc("read_support_discussion", { p_id: selected });
  if (error) throw new ContributionError("UNAVAILABLE");
  if (!data) throw new ContributionError("NOT_FOUND");
  return { discussion: toPublicPost(data.discussion as PublicPostRow), replies: (data.replies as PublicPostRow[]).map(toPublicPost) };
}
export async function submitSupportPost(input: unknown, parent?: unknown) {
  const actor = await requireActor();
  const selected = parent === undefined ? null : parseSupport(z.uuid(), parent);
  const value = selected ? parseSupport(replyInput, input) : parseSupport(questionInput, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_support_post", {
    p_actor: actor, p_parent: selected, p_title: "title" in value ? value.title : null, p_body: value.body,
    p_language: value.originalLanguage, p_anonymous: value.isAnonymous, p_name: value.displayName ?? null,
  });
  if (error) throw new ContributionError(error.code === "P0002" ? "NOT_FOUND" : "UNAVAILABLE");
  if (!data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "published" as const };
}
