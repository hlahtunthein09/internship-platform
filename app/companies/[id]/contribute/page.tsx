import { Suspense } from "react";
import { CompanyContribution } from "@/components/companies/company-form-pages";
import { CompanyLoading } from "@/components/companies/company-loading";
import type { CompanyPageParams } from "@/lib/features/companies/navigation";
export default async function ContributePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<CompanyPageParams> }) {
  const [{ id }, filters] = await Promise.all([params, searchParams]);
  return <Suspense key={id + JSON.stringify(filters)} fallback={<CompanyLoading />}><CompanyContribution id={id} searchParams={Promise.resolve(filters)} /></Suspense>;
}
