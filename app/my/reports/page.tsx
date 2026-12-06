import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { ownReports } from "@/lib/features/reports/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { SupportShell } from "@/components/support/page-shell";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await ownReports(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("myReports")}</h1><p>{t("reportNotice")}</p><p>{t("reportBound")}</p>{!items.length && <p>{t("emptyReports")}</p>}
    {items.map(item => <article key={item.id} className="border p-4 space-y-2"><p>{t("status")}: {t(`statuses.${item.status}`)} · {t(`targets.${item.targetType}`)} · {t(`reasons.${item.reasonCode}`)}</p><p className="whitespace-pre-wrap">{item.details}</p><Link href={item.targetType === "preparation_tip" ? `/preparation/tips/${item.targetId}` : item.targetType === "discussion" ? `/support/${item.targetId}` : item.targetType === "opportunity" ? "/opportunities" : "/support"} className="underline">{t("viewContent")}</Link></article>)}</>;
}
export default function MyReportsPage() { return <SupportShell><Content /></SupportShell>; }
