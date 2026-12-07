import { resourceSearchSchema, type ResourceSearchParams } from "./schemas";

export type DiscoveryParams = Record<string, string | string[] | undefined>;
export function discoveryFilters(params: DiscoveryParams): ResourceSearchParams {
  const parsed = resourceSearchSchema.parse({
    q: typeof params.q === "string" ? params.q : undefined,
    category: typeof params.category === "string" ? params.category : undefined,
  });
  return { ...(parsed.q ? { q: parsed.q } : {}), ...(parsed.category ? { category: parsed.category } : {}) };
}
export function opportunityHref(id?: string, q?: string) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  return `/opportunities${id ? `/${id}` : ""}${query.size ? `?${query}` : ""}`;
}
export function resourcesHref(filters: ResourceSearchParams) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.category) query.set("category", filters.category);
  return `/resources${query.size ? `?${query}` : ""}`;
}
