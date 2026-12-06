import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { ArrowLeft, BriefcaseBusiness, ExternalLink } from "lucide-react";
import { getOpportunity } from "@/lib/features/opportunities/service.server";
import { ReportControl } from "@/components/reports/report-control";
import { OpportunityFacts } from "@/components/opportunities/opportunity-facts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const t = await getTranslations("opportunities"), ui = await getTranslations("studentScreens");
  let item: Awaited<ReturnType<typeof getOpportunity>>;
  try { item = await getOpportunity(id); } catch { return <p role="alert" className="student-status">{t("unavailable")}</p>; }
  if (!item) notFound();
  return <div className="student-list">
    <Link href="/opportunities" className="student-back"><ArrowLeft size={16} aria-hidden="true" />{ui("backOpportunities")}</Link>
    <div className="student-detail-grid">
      <div className="student-list">
        <Card className="student-page-header">
          <div className="student-list-identity"><span className="student-icon-tile"><BriefcaseBusiness size={24} aria-hidden="true" /></span><div><h1>{item.title}</h1><p>{t("notice")}</p></div></div>
          <OpportunityFacts item={item} />
        </Card>
        <Card className="student-section space-y-6">
          <section><h2>{ui("aboutOpportunity")}</h2><p className="student-card-description mt-2">{item.summary}</p></section>
          <section className="border-t pt-5"><h2>{t("requirements")}</h2><p className="student-card-description mt-2">{item.requirements || t("unknown")}</p></section>
          <section className="border-t pt-5"><h2>{ui("sourceAttribution")}</h2><p className="student-card-description mt-2">{t("sourceNotice")}</p><p className="student-meta mt-3">{t("sourceDate")}: {item.sourceDate || t("unknown")}</p>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-2 text-sm text-primary underline break-all">{item.sourceUrl}<ExternalLink size={14} className="shrink-0" aria-hidden="true" /></a>}</section>
        </Card>
      </div>
      <aside className="student-detail-rail">
        <Card className="student-section space-y-5"><h2>{ui("opportunitySummary")}</h2><dl>
          <div><dt>{t("deadline")}</dt><dd>{item.deadline || t("unknown")}</dd></div>
          <div><dt>{ui("availability")}</dt><dd>{t(`deadlineStates.${item.deadlineState}`)}</dd></div>
          <div><dt>{t("lastCheckedAt")}</dt><dd>{item.lastCheckedAt || t("unknown")}</dd></div>
        </dl><p className="student-card-description">{t(`freshnessStates.${item.freshness}`)}</p>{item.sourceUrl && <Button asChild className="w-full whitespace-normal h-auto min-h-10"><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{t("originalSource")}<ExternalLink aria-hidden="true" /></a></Button>}{item.companyId && <Button asChild variant="outline" className="w-full"><Link href={`/companies/${item.companyId}`}>{t("company")}</Link></Button>}</Card>
        <Card className="student-section student-report"><ReportControl targetType="opportunity" targetId={item.id} /></Card>
      </aside>
    </div>
  </div>;
}
export default function OpportunityDetailPage(props: { params: Promise<{ id: string }> }) {
  return <main className="shell-page"><Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense></main>;
}
