import type { ExperienceDto } from "../companies/dto";
import type { PublicPost } from "../support/dto";
import type { PublicOpportunity } from "../opportunities/dto";
import type { PublicTip } from "../preparation/contracts";

export const CONTENT_TYPES = ["experience", "question", "opportunity", "tip"] as const;
export type ContentType = typeof CONTENT_TYPES[number];
export type FeedFilter = ContentType | "all";
export type FeedExperience = ExperienceDto & { companyName: string };
export type FeedItem = { type: "experience"; data: FeedExperience } | { type: "question"; data: PublicPost } |
  { type: "opportunity"; data: PublicOpportunity } | { type: "tip"; data: PublicTip };
export interface PublicFeed { items: FeedItem[]; unavailable: ContentType[] }
export function contentType(value: unknown): ContentType | null {
  return CONTENT_TYPES.includes(value as ContentType) ? value as ContentType : null;
}
export function feedFilter(value: unknown): FeedFilter { return contentType(value) ?? "all"; }
export function communityUrl(filter: FeedFilter, compose?: ContentType | null) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("type", filter);
  if (compose) params.set("compose", compose);
  return params.size ? `/?${params}` : "/";
}
