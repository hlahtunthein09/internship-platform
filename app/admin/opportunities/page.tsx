import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { OpportunityManager } from "@/components/opportunities/opportunity-manager";
import { opportunityQueue } from "@/lib/features/opportunities/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
async function Content() {
  const t = await getTranslations("opportunities"), common = await getTranslations("contributions"); let items;
  try { items = await opportunityQueue(); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <ScreenPanel role="alert">{common("adminDenied")}</ScreenPanel>;
  }
  return <><ScreenHeader title={t("adminTitle")} /><OpportunityManager initialItems={items} admin /></>;
}
export default function AdminOpportunitiesPage() {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>;
}
