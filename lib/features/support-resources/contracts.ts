import { z } from "zod";
import { toPreparationResource } from "../preparation/contracts.ts";
import type { ResourceDto } from "../discovery/dto";
export const supportKinds = ["guideline", "contact", "external"] as const;
export const supportResourceSearch = z.object({ q: z.string().trim().max(100).optional(), kind: z.enum(["all", ...supportKinds]).optional() }).strict();
export function toSupportResource(row: ResourceDto) {
  if (!supportKinds.includes(row.supportKind as typeof supportKinds[number])) return null;
  const source = toPreparationResource(row); // Reuse the existing safe URL/checked-date projection.
  return source ? { ...source, kind: row.supportKind as typeof supportKinds[number] } : null;
}
