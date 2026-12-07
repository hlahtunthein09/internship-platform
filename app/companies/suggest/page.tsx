import { Suspense } from "react";
import { CompanySuggestion } from "@/components/companies/company-form-pages";
import { CompanyLoading } from "@/components/companies/company-loading";
import type { CompanyPageParams } from "@/lib/features/companies/navigation";
export default async function SuggestCompanyPage({ searchParams }: { searchParams: Promise<CompanyPageParams> }) {
  const filters = await searchParams;
  return <Suspense key={JSON.stringify(filters)} fallback={<CompanyLoading />}><CompanySuggestion searchParams={Promise.resolve(filters)} /></Suspense>;
}
