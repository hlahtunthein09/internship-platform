import "server-only";
import { listFeedExperiences } from "@/lib/features/companies/service.server";
import { listDiscussions } from "@/lib/features/support/service.server";
import { listOpportunities } from "@/lib/features/opportunities/service.server";
import { listPreparationTips } from "@/lib/features/preparation/service.server";
import { CONTENT_TYPES, type FeedItem, type PublicFeed } from "./contracts";

// A bounded sample, round-robin by type, retaining each source's stable order.
// No global chronology, personalization, raw rows or private source fallbacks.
export async function listPublicFeed(): Promise<PublicFeed> {
  const results = await Promise.allSettled([listFeedExperiences(), listDiscussions(), listOpportunities(), listPreparationTips()]);
  const items: FeedItem[] = [], unavailable: PublicFeed["unavailable"] = [];
  results.forEach((result, index) => { if (result.status === "rejected") unavailable.push(CONTENT_TYPES[index]); });
  for (let offset = 0; offset < 12; offset++) {
    results.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value[offset]) {
        items.push({ type: CONTENT_TYPES[index], data: result.value[offset] } as FeedItem);
      }
    });
  }
  return { items, unavailable };
}
