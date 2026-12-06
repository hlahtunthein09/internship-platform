"use client";
import Link from "next/link";
import { ReportControl } from "@/components/reports/report-control";
import { useTranslations } from "next-intl";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";
import { BriefcaseBusiness, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function OpportunityCard({ item }: { item: PublicOpportunity }) {
  const t = useTranslations("opportunities");
  const ui = useTranslations("studentScreens");
  return <article><Card className="student-list-card">
    <div className="student-list-identity">
      <span className="student-icon-tile"><BriefcaseBusiness size={24} aria-hidden="true" /></span>
      <div><h2><Link href={`/opportunities/${item.id}`} className="hover:text-primary">{item.title}</Link></h2><p className="student-meta">{t(`freshnessStates.${item.freshness}`)}</p></div>
    </div>
    <div className="student-meta"><Badge variant="secondary">{t(`deadlineStates.${item.deadlineState}`)}</Badge><span>{t("deadline")}: {item.deadline || t("unknown")}</span></div>
    <p className="student-card-description">{item.summary}</p>
    <div className="student-list-footer">
      <div className="student-meta"><span>{t("lastCheckedAt")}: {item.lastCheckedAt || t("unknown")}</span>{item.companyId && <Link href={`/companies/${item.companyId}`} className="text-primary underline">{t("company")}</Link>}</div>
      <Button asChild><Link href={`/opportunities/${item.id}`}>{ui("details")}</Link></Button>
    </div>
    <div className="student-meta">{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline">{t("originalSource")}<ExternalLink size={14} aria-hidden="true" /></a>}<span>{t("sourceNotice")}</span></div>
    <div className="student-report"><ReportControl targetType="opportunity" targetId={item.id} /></div>
  </Card></article>;
}
