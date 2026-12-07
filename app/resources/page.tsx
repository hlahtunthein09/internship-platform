import { Suspense } from "react";
import { ResourceBrowser } from "@/components/discovery/resource-browser";
import { DiscoveryLoading } from "@/components/discovery/discovery-loading";
import type { DiscoveryParams } from "@/lib/features/discovery/navigation";

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<DiscoveryParams> }) {
  const params = await searchParams;
  return <Suspense key={JSON.stringify(params)} fallback={<DiscoveryLoading />}><ResourceBrowser searchParams={Promise.resolve(params)} /></Suspense>;
}
