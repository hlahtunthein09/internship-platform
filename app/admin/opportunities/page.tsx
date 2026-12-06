import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { OpportunityManager } from "@/components/opportunities/opportunity-manager";
import { opportunityQueue } from "@/lib/features/opportunities/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
async function Content() {
  const t = await getTranslations("opportunities"), common = await getTranslations("contributions"); let items;
  try { items = await opportunityQueue(); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p role="alert">{common("adminDenied")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{t("adminTitle")}</h1><OpportunityManager initialItems={items} admin /></>;
}
export default function AdminOpportunitiesPage() {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>;
}
