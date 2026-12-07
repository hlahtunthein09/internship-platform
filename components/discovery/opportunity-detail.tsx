import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";

import { getTranslations } from "next-intl/server";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";
import { OpportunitySource, isExampleSource } from "./opportunity-source";
import { OpportunityReport } from "./opportunity-report";
import { opportunityHref } from "@/lib/features/discovery/navigation";

export async function OpportunityDetail({ item, companyName, q, signedIn = false }: { item: PublicOpportunity; companyName?: string; q?: string; signedIn?: boolean }) {
  const t = await getTranslations("discoveryUX"), source = await getTranslations("opportunities"), ux = await getTranslations("opportunityFeed");
  return <PublicTranslation contentType="opportunity" contentId={item.id} fields={{ title: item.title, summary: item.summary, requirements: item.requirements }}><article className="feed-post discovery-detail" aria-labelledby="opportunity-title">
    <header>
      <p className="discovery-meta">{t("communityShared")}</p>
      <h2 id="opportunity-title"><TranslatedText field="title" original={item.title} /></h2>
      {item.companyId && <Link className="discovery-company" href={`/companies/${item.companyId}`}>{companyName || t("companyProfile")}</Link>}
      <p className="discovery-deadline">{source(`deadlineStates.${item.deadlineState}`)}</p>
      {isExampleSource(item.sourceUrl) && <p className="opportunity-synthetic-note">{ux("syntheticNotice")}</p>}
      <div className="post-actions"><OpportunitySource url={item.sourceUrl} /></div>
    </header>
    <section><h3>{t("about")}</h3><p className="discovery-body"><TranslatedText field="summary" original={item.summary} /></p></section>
    <section><h3>{t("requirements")}</h3><p className="discovery-body">{item.requirements ? <TranslatedText field="requirements" original={item.requirements} /> : t("requirementsUnknown")}</p></section>
    <TranslationControls /><section><h3>{t("source")}</h3>
      <dl className="discovery-facts">
        <div><dt>{t("deadline")}</dt><dd>{item.deadline || source("unknown")}</dd></div>
        <div><dt>{t("sourceDate")}</dt><dd>{item.sourceDate || source("unknown")}</dd></div>
        <div><dt>{t("checkedDate")}</dt><dd>{item.lastCheckedAt || source("unknown")}</dd></div>
      </dl>
      <p className="discovery-meta">{source(`freshnessStates.${item.freshness}`)}</p>
      {item.sourceUrl && <p className="discovery-meta">{item.sourceUrl}</p>}
      <p className="discovery-meta">{source("sourceNotice")}</p>
    </section>
    <section className="discovery-report"><OpportunityReport key={item.id} targetId={item.id} signedIn={signedIn} destination={`${opportunityHref(item.id, q)}#report-opportunity-${item.id}`} /></section>
  </article></PublicTranslation>;
}
