import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { reportQueue } from "@/lib/features/reports/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { ReportManager } from "@/components/reports/report-manager";
import { SupportShell } from "@/components/support/page-shell";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await reportQueue(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.FORBIDDEN")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("adminTitle")}</h1><ReportManager initialItems={items} /></>;
}
export default function AdminReportsPage() { return <SupportShell><Content /></SupportShell>; }
