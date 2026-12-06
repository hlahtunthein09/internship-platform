import "server-only";
import { z } from "zod";
import { connection } from "next/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { listResources } from "@/lib/features/discovery/service.server";
import { ContributionError, requireActor } from "@/lib/features/contributions/service.server";
import { parseSupport } from "@/lib/features/support/service.server";
import { tipInput, toPublicTip, toPreparationResource } from "./contracts";
const COLUMNS = "id,body,original_language,is_anonymous,public_author_name";
export async function preparationResources() {
  await connection();
  const result = await listResources({ category: "preparation" });
  return result.items.flatMap(row => { const item = toPreparationResource(row); return item ? [item] : []; });
}
export async function listPreparationTips() {
  await connection();
  const { data, error } = await createPrivilegedClient().from("public_preparation_tips").select(COLUMNS)
    .order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  return (data ?? []).map(toPublicTip);
}
export async function preparationTipDetail(id: unknown) {
  const selected = parseSupport(z.uuid(), id); await connection();
  const { data, error } = await createPrivilegedClient().from("public_preparation_tips").select(COLUMNS).eq("id", selected).maybeSingle();
  if (error) throw new ContributionError("UNAVAILABLE");
  if (!data) throw new ContributionError("NOT_FOUND");
  return toPublicTip(data);
}
export async function submitPreparationTip(input: unknown) {
  const actor = await requireActor(), value = parseSupport(tipInput, input);
  const { data, error } = await createPrivilegedClient().rpc("submit_preparation_tip", {
    p_actor: actor, p_body: value.body, p_language: value.originalLanguage, p_anonymous: value.isAnonymous, p_name: value.displayName ?? null,
  });
  if (error || !data?.[0]) throw new ContributionError("UNAVAILABLE");
  return { id: data[0].id as string, status: "published" as const };
}
export async function ownPreparationTips(id?: unknown) {
  const actor = await requireActor(), selected = id === undefined ? undefined : parseSupport(z.uuid(), id);
  let query = createPrivilegedClient().from("preparation_tips").select(`${COLUMNS},status`).eq("author_id", actor);
  if (selected) query = query.eq("id", selected);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new ContributionError("UNAVAILABLE");
  if (selected && !data?.length) throw new ContributionError("NOT_FOUND");
  return (data ?? []).map(row => ({ ...toPublicTip(row), status: row.status as "published" | "hidden" }));
}
