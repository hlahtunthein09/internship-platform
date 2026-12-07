import { Suspense } from "react";
import { OpportunityBrowser } from "@/components/discovery/opportunity-browser";
import { DiscoveryLoading } from "@/components/discovery/discovery-loading";
import type { DiscoveryParams } from "@/lib/features/discovery/navigation";

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<DiscoveryParams> }) {
  const params = await searchParams;
  return <Suspense key={JSON.stringify(params)} fallback={<DiscoveryLoading />}><OpportunityBrowser searchParams={Promise.resolve(params)} /></Suspense>;
}
