import "server-only";
import { createClient } from "@/lib/supabase/server";

import type { ResourceDto, ResourceListResult, ResourceCategory } from "./dto";
import type { ResourceSearchParams } from "./schemas";

const MAX_RESULTS = 50;

/**
 * Maps a raw DB row to the public DTO.
 * Explicit field allowlist — never serialize raw rows.
 */
function toDto(row: {
  id: string;
  title: string;
  description: string;
  category: string;
  source_url: string;
  source_checked_at: string | null;
}): ResourceDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as ResourceCategory,
    sourceUrl: row.source_url,
    sourceCheckedAt: row.source_checked_at,
  };
}

/**
 * Fetch published discovery resources with optional search and category filter.
 * Server-only: uses privileged client with explicit column selection.
 * Only published rows are returned.
 */
export async function listResources(
  params: ResourceSearchParams,
): Promise<ResourceListResult> {
  const supabase = await createClient();

  let query = supabase
    .from("resources")
    .select("id, title, description, category, source_url, source_checked_at", {
      count: "exact",
    })
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(MAX_RESULTS);

  if (params.q) {
    // Parameterized ILIKE search on title and description
    const pattern = `%${params.q.replace(/[%_]/g, "\\$&")}%`;
    query = query.or(`title.ilike.${pattern},description.ilike.${pattern}`);
  }

  if (params.category) {
    query = query.eq("category", params.category);
  }

  const { data, error, count } = await query;

  if (error) {
    // Sanitized error — no SQL details leaked
    throw new Error("Failed to load resources");
  }

  return {
    items: (data ?? []).map(toDto),
    total: count ?? 0,
  };
}
