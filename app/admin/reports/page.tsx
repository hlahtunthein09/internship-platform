import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { reportQueue } from "@/lib/features/reports/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { ReportManager } from "@/components/reports/report-manager";
import { Suspense } from "react";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await reportQueue(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <ScreenPanel role="alert">{t("errors.FORBIDDEN")}</ScreenPanel>; }
  return <><ScreenHeader title={t("adminTitle")} /><ReportManager initialItems={items} /></>;
}
export default function AdminReportsPage() { return <main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main>; }
