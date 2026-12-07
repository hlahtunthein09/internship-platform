import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { OpportunityManager } from "@/components/opportunities/opportunity-manager";
import { ownOpportunities } from "@/lib/features/opportunities/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
async function Content() {
  const t = await getTranslations("opportunities"); let items;
  try { items = await ownOpportunities(); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <ScreenPanel role="alert">{t("unavailable")}</ScreenPanel>;
  }
  return <><ScreenHeader title={t("myTitle")} /><p className="workflow-actions"><Button asChild variant="outline"><Link href="/opportunities/submit">{t("share")}</Link></Button></p><OpportunityManager initialItems={items} /></>;
}
export default function MyOpportunitiesPage() {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>;
}
