import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { ownReports } from "@/lib/features/reports/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { Suspense } from "react";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await ownReports(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <ScreenPanel role="alert">{t("errors.UNAVAILABLE")}</ScreenPanel>; }
  return <><ScreenHeader title={t("myReports")} /><p className="workflow-note">{t("reportNotice")}</p><p className="workflow-meta">{t("reportBound")}</p>{!items.length && <ScreenPanel className="workflow-empty">{t("emptyReports")}</ScreenPanel>}
    {items.map(item => <ScreenPanel role="article" key={item.id}><p className="workflow-meta"><strong data-status={item.status}>{t("status")}: {t(`statuses.${item.status}`)}</strong><span>{t(`targets.${item.targetType}`)}</span><span>{t(`reasons.${item.reasonCode}`)}</span></p><p className="whitespace-pre-wrap">{item.details}</p><Button asChild variant="outline"><Link href={item.targetType === "preparation_tip" ? `/preparation/tips/${item.targetId}` : item.targetType === "discussion" ? `/support/${item.targetId}` : item.targetType === "opportunity" ? "/opportunities" : "/support"} >{t("viewContent")}</Link></Button></ScreenPanel>)}</>;
}
export default function MyReportsPage() { return <main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main>; }
