"use client";
import Link from "next/link";
import { ReportControl } from "@/components/reports/report-control";
import { useTranslations } from "next-intl";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";

export function OpportunityCard({ item }: { item: PublicOpportunity }) {
  const t = useTranslations("opportunities");
  return <article className="border rounded p-4 space-y-2">
    <h2 className="font-semibold text-lg">{item.title}</h2>
    <p className="whitespace-pre-wrap">{item.summary}</p>
    <p className="whitespace-pre-wrap">{t("requirements")}: {item.requirements || t("unknown")}</p>
    <p>{t("deadline")}: {item.deadline || t("unknown")} · <strong>{t(`deadlineStates.${item.deadlineState}`)}</strong></p>
    <p>{t("sourceDate")}: {item.sourceDate || t("unknown")}</p>
    <p>{t("lastCheckedAt")}: {item.lastCheckedAt || t("unknown")} · {t(`freshnessStates.${item.freshness}`)}</p>
    <p className="text-sm">{t("sourceNotice")}</p>
    {item.sourceUrl && <p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{t("originalSource")}</a></p>}
    {item.companyId && <p><Link href={`/companies/${item.companyId}`} className="underline">{t("company")}</Link></p>}
    <ReportControl targetType="opportunity" targetId={item.id} />
  </article>;
}
