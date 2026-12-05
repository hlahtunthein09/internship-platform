export interface CompanyDto {
  id: string;
  name: string;
  industry: string;
  location: string;
  summary: string;
  websiteUrl: string | null;
  careersUrl: string | null;
  sourceUrl: string | null;
  lastCheckedDate: string | null;
}

export interface ExperienceDto {
  id: string;
  companyId: string;
  body: string;
  originalLanguage: string;
  occurredPeriod: string | null;
  publicAuthorName: string;
  isAnonymous: boolean;
  contentVersion: number;
  sourceType: "student-reported";
}

export interface CompanyRow {
  id: string;
  name: string;
  industry: string;
  location: string;
  summary: string;
  website_url: string | null;
  careers_url: string | null;
  source_url: string | null;
  last_checked_at: string | null;
}

export interface ExperienceRow {
  id: string;
  company_id: string;
  body: string;
  original_language: string;
  occurred_period: string | null;
  is_anonymous: boolean;
  public_author_name: string | null;
  content_version: number;
}

// Defense in depth: invalid or unsafe URLs never become public links.
function publicUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href : null;
  } catch {
    return null;
  }
}

export function toCompanyDto(row: CompanyRow): CompanyDto {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    location: row.location,
    summary: row.summary,
    websiteUrl: publicUrl(row.website_url),
    careersUrl: publicUrl(row.careers_url),
    sourceUrl: publicUrl(row.source_url),
    lastCheckedDate: row.last_checked_at?.slice(0, 10) ?? null,
  };
}

export function toExperienceDto(row: ExperienceRow): ExperienceDto {
  return {
    id: row.id,
    companyId: row.company_id,
    body: row.body,
    originalLanguage: row.original_language,
    occurredPeriod: row.occurred_period,
    publicAuthorName: row.is_anonymous ? "Anonymous Student" : row.public_author_name!,
    isAnonymous: row.is_anonymous,
    contentVersion: row.content_version,
    sourceType: "student-reported",
  };
}
