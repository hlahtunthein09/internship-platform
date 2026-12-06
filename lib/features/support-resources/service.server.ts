import "server-only";
import { connection } from "next/server";
import { listResources } from "@/lib/features/discovery/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { supportResourceSearch, toSupportResource } from "./contracts";
export async function listSupportResources(input: unknown = {}) {
  const result = supportResourceSearch.safeParse(input);
  if (!result.success) throw new ContributionError("INVALID_INPUT");
  await connection();
  try {
    const rows = await listResources({ q: result.data.q }, { kind: result.data.kind ?? "all" });
    return { items: rows.items.flatMap(row => { const item = toSupportResource(row); return item ? [item] : []; }), total: rows.total };
  } catch { throw new ContributionError("UNAVAILABLE"); }
}
