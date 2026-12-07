import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ownPreparationTips } from "@/lib/features/preparation/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { TipCard } from "@/components/preparation/tip-card";
async function Content() {
  const t = await getTranslations("preparation"); let items;
  try { items = await ownPreparationTips(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <ScreenPanel role="alert">{t("errors.UNAVAILABLE")}</ScreenPanel>; }
  return <><ScreenHeader title={t("myTips")} /><Button asChild variant="outline"><Link href="/preparation/contribute">{t("share")}</Link></Button><p className="workflow-meta">{t("boundedTips")}</p>{!items.length && <ScreenPanel className="workflow-empty">{t("emptyTips")}</ScreenPanel>}{items.map(item => <TipCard key={item.id} item={item} status={item.status} />)}</>;
}
export default function OwnPreparationTipsPage() { return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>; }
