import { companySearchSchema } from "./schemas";
export type CompanyPageParams = Record<string, string | string[] | undefined>;
export function companySearch(params: CompanyPageParams) {
  return companySearchSchema.safeParse({ q: params.q });
}
export function companyHref(id?: string, q?: string, contribute = false) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  return `/companies${id ? `/${id}${contribute ? "/contribute" : ""}` : ""}${query.size ? `?${query}` : ""}`;
}
export function suggestionHref(q?: string) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  return `/companies/suggest${query.size ? `?${query}` : ""}`;
}
