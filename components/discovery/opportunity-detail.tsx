import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";
import { Button } from "@/components/ui/button";
import { ReportControl } from "@/components/reports/report-control";

export async function OpportunityDetail({ item, companyName }: { item: PublicOpportunity; companyName?: string }) {
  const t = await getTranslations("discoveryUX"), source = await getTranslations("opportunities");
  return <article className="discovery-detail" aria-labelledby="opportunity-title">
    <header>
      <p className="discovery-meta">{t("communityShared")}</p>
      <h2 id="opportunity-title">{item.title}</h2>
      {item.companyId && <Link className="discovery-company" href={`/companies/${item.companyId}`}>{companyName || t("companyProfile")}</Link>}
      <p className="discovery-deadline">{source(`deadlineStates.${item.deadlineState}`)}</p>
      <div className="discovery-detail-actions">{item.sourceUrl && <Button asChild><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{source("originalSource")}<ExternalLink aria-hidden="true" /></a></Button>}</div>
    </header>
    <section><h3>{t("about")}</h3><p className="discovery-body">{item.summary}</p></section>
    <section><h3>{t("requirements")}</h3><p className="discovery-body">{item.requirements || t("requirementsUnknown")}</p></section>
    <section><h3>{t("source")}</h3>
      <dl className="discovery-facts">
        <div><dt>{t("deadline")}</dt><dd>{item.deadline || source("unknown")}</dd></div>
        <div><dt>{t("sourceDate")}</dt><dd>{item.sourceDate || source("unknown")}</dd></div>
        <div><dt>{t("checkedDate")}</dt><dd>{item.lastCheckedAt || source("unknown")}</dd></div>
      </dl>
      <p className="discovery-meta">{source(`freshnessStates.${item.freshness}`)}</p>
      {item.sourceUrl && <a className="discovery-source-url" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceUrl}<ExternalLink size={14} aria-hidden="true" /></a>}
      <p className="discovery-meta">{source("sourceNotice")}</p>
    </section>
    <section className="discovery-report"><ReportControl key={item.id} targetType="opportunity" targetId={item.id} /></section>
  </article>;
}
