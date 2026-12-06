import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { listCompanies } from "@/lib/features/companies/service.server";
async function Content() {
  const t = await getTranslations("opportunities");
  let companies;
  try { await requireActor(); companies = (await listCompanies()).items.map(({ id, name }) => ({ id, name })); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p role="alert">{t("unavailable")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{t("share")}</h1><OpportunityForm companies={companies} /></>;
}
export default function SubmitOpportunityPage() {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>;
}
