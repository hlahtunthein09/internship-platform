import "server-only";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import type { ResourceDto, ResourceListResult, ResourceCategory } from "./dto";
import type { ResourceSearchParams } from "./schemas";

const MAX_RESULTS = 50;

function toDto(row: {
  id: string;
  title: string;
  description: string;
  category: string;
  source_url: string;
  source_checked_at: string | null;
  support_kind?: "guideline" | "contact" | "external" | null;
}): ResourceDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as ResourceCategory,
    sourceUrl: row.source_url,
    sourceCheckedAt: row.source_checked_at,
    supportKind: row.support_kind ?? null,
  };
}

/**
 * Escape ILIKE special characters in user input.
 * Prevents PostgREST filter injection via % and _ wildcards.
 */
function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, "\\$&");
}

/**
 * Fetch published discovery resources with optional search and category filter.
 * Uses server-only privileged client (SUPABASE_SECRET_KEY).
 * Only published rows are returned. Public DTO allowlist enforced.
 */
export async function listResources(
  params: ResourceSearchParams,
  supportScope?: { kind: "all" | "guideline" | "contact" | "external" },
): Promise<ResourceListResult> {
  const supabase = createPrivilegedClient();

  let query = supabase
    .from("resources")
    .select("id, title, description, category, source_url, source_checked_at, support_kind", {
      count: "exact",
    })
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(MAX_RESULTS);

  if (supportScope) {
    query = query.not("support_kind", "is", null);
    if (supportScope.kind !== "all") query = query.eq("support_kind", supportScope.kind);
  }

  if (params.q) {
    // Escape ILIKE wildcards, then quote the operand for PostgREST filter grammar.
    const pattern = `%${escapeLike(params.q)}%`;
    const operand = `"${pattern
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')}"`;

    query = query.or(
      `title.ilike.${operand},description.ilike.${operand}`,
      { referencedTable: undefined },
    );
  }

  if (params.category) {
    // Category is already validated by Zod enum — safe to use directly
    query = query.eq("category", params.category);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error("Failed to load resources");
  }

  return {
    items: (data ?? []).map(toDto),
    total: count ?? 0,
  };
}
