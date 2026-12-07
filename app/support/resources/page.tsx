import { SupportShell } from "@/components/support/page-shell";
import { SupportResources } from "@/components/support/support-resources-page";
export default async function SupportResourcesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = await searchParams;
  return <SupportShell key={JSON.stringify(filters)}><SupportResources searchParams={Promise.resolve(filters)} /></SupportShell>;
}
