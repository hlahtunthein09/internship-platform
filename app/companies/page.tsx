import { Suspense } from "react";
import { CompanyDirectory } from "@/components/companies/company-directory";
import { CompanyLoading } from "@/components/companies/company-loading";
import type { CompanyPageParams } from "@/lib/features/companies/navigation";
export default async function CompaniesPage({ searchParams }: { searchParams: Promise<CompanyPageParams> }) {
  const filters = await searchParams;
  return <Suspense key={JSON.stringify(filters)} fallback={<CompanyLoading />}><CompanyDirectory searchParams={Promise.resolve(filters)} /></Suspense>;
}
