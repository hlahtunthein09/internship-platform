import { replyInput } from "../support/schemas.ts";
import { toPublicPost } from "../support/dto.ts";
import { safeSourceUrl } from "../opportunities/schemas.ts";
import type { ResourceDto } from "../discovery/dto";
export const tipInput = replyInput;
export const toPublicTip = toPublicPost;
export type TipInput = import("zod").infer<typeof tipInput>;
export type PublicTip = ReturnType<typeof toPublicTip>;
export function toPreparationResource(row: ResourceDto) {
  const sourceUrl = safeSourceUrl(row.sourceUrl);
  if (!sourceUrl) return null;
  const date = row.sourceCheckedAt ? new Date(row.sourceCheckedAt) : null;
  return { id: row.id, title: row.title, description: row.description, sourceUrl,
    checkedDate: date && Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : null };
}
