import type { z } from "zod";
import type { supportResourceSearch } from "@/lib/features/support-resources/contracts";
export function supportResourcesHref(filters: z.infer<typeof supportResourceSearch>) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.kind) query.set("kind", filters.kind);
  return `/support/resources${query.size ? `?${query}` : ""}`;
}
export function reportActionId(type: "discussion" | "reply", id: string) { return `report-${type}-${id}`; }
