import "server-only";
import { connection } from "next/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { companyIdSchema, companySearchSchema } from "./schemas";
import { toCompanyDto, toExperienceDto, type ExperienceRow } from "./dto";

const COMPANY_COLUMNS = "id,name,industry,location,summary,website_url,careers_url,source_url,last_checked_at";
const EXPERIENCE_COLUMNS = "id,company_id,body,original_language,occurred_period,is_anonymous,public_author_name,content_version";
const MAX_RESULTS = 50;

// Published parent and approved child are evaluated in the same statement.
export async function listFeedExperiences() {
  await connection();
  const { data, error } = await createPrivilegedClient().from("experiences")
    .select(`${EXPERIENCE_COLUMNS},companies!inner(id,name)`)
    .eq("status", "approved").eq("companies.is_published", true)
    .order("created_at", { ascending: false }).order("id").limit(12)
    .returns<(ExperienceRow & { companies: { id: string; name: string } })[]>();
  if (error) throw new CompanyReadError("UNAVAILABLE");
  return (data ?? []).map(row => ({ ...toExperienceDto(row), companyName: row.companies.name }));
}

export class CompanyReadError extends Error {
  constructor(public readonly code: "INVALID_INPUT" | "UNAVAILABLE") {
    super(code === "INVALID_INPUT" ? "Invalid company request" : "Company information is temporarily unavailable");
  }
}

export async function listCompanies(input: unknown = {}) {
  const parsed = companySearchSchema.safeParse(input);
  if (!parsed.success) throw new CompanyReadError("INVALID_INPUT");
  await connection();
  const client = createPrivilegedClient();
  let query = client.from("companies").select(COMPANY_COLUMNS, { count: "exact" })
    .eq("is_published", true).order("name").order("id").limit(MAX_RESULTS);

  if (parsed.data.q) {
    // Same two layers as accepted VS-01: ILIKE escaping, then PostgREST quoting.
    const escapeLike = (text: string) => text.replace(/[\\%_]/g, "\\$&");
    const pattern = `%${escapeLike(parsed.data.q)}%`;
    const operand = `"${pattern.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    query = query.or(`name.ilike.${operand},summary.ilike.${operand}`, { referencedTable: undefined });
  }

  const { data, error, count } = await query;
  if (error) throw new CompanyReadError("UNAVAILABLE");
  return { items: (data ?? []).map(toCompanyDto), total: count ?? 0 };
}

export async function getCompany(input: unknown) {
  const parsed = companyIdSchema.safeParse(input);
  if (!parsed.success) throw new CompanyReadError("INVALID_INPUT");
  await connection();
  const client = createPrivilegedClient();
  const { data: company, error } = await client.from("companies")
    .select(COMPANY_COLUMNS).eq("id", parsed.data).eq("is_published", true).maybeSingle();
  if (error) throw new CompanyReadError("UNAVAILABLE");
  if (!company) return null;

  // Inner join re-enforces visibility in the same statement as the experience read.
  // Neither author_id nor profiles nor moderation metadata is selected.
  const { data: experiences, error: experienceError, count } = await client.from("experiences")
    .select(`${EXPERIENCE_COLUMNS},companies!inner(id)`, { count: "exact" })
    .eq("company_id", parsed.data).eq("status", "approved")
    .eq("companies.is_published", true)
    .order("created_at", { ascending: false }).order("id").limit(MAX_RESULTS);
  if (experienceError) throw new CompanyReadError("UNAVAILABLE");

  // Recheck after the second read; never return a now-unpublished parent.
  const { data: visible, error: visibilityError } = await client.from("companies")
    .select("id").eq("id", parsed.data).eq("is_published", true).maybeSingle();
  if (visibilityError) throw new CompanyReadError("UNAVAILABLE");
  if (!visible) return null;

  return {
    company: toCompanyDto(company),
    experiences: (experiences ?? []).map(toExperienceDto),
    experienceTotal: count ?? 0,
  };
}
