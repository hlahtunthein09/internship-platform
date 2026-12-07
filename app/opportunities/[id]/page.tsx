import { Suspense } from "react";
import { OpportunityBrowser } from "@/components/discovery/opportunity-browser";
import { DiscoveryLoading } from "@/components/discovery/discovery-loading";
import type { DiscoveryParams } from "@/lib/features/discovery/navigation";

export default async function OpportunityDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<DiscoveryParams> }) {
  const [{ id }, filters] = await Promise.all([params, searchParams]);
  return <Suspense key={JSON.stringify(filters)} fallback={<DiscoveryLoading />}><OpportunityBrowser id={id} searchParams={Promise.resolve(filters)} /></Suspense>;
}
