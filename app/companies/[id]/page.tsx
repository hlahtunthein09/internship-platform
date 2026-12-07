import { Suspense } from "react";
import { CompanyProfile } from "@/components/companies/company-profile";
import { CompanyLoading } from "@/components/companies/company-loading";
import type { CompanyPageParams } from "@/lib/features/companies/navigation";
export default async function CompanyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<CompanyPageParams> }) {
  const [{ id }, filters] = await Promise.all([params, searchParams]);
  return <Suspense key={id + JSON.stringify(filters)} fallback={<CompanyLoading />}><CompanyProfile id={id} searchParams={Promise.resolve(filters)} /></Suspense>;
}
