import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PostHeader } from "@/components/community/post-parts";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";
import { opportunityHref } from "@/lib/features/discovery/navigation";
import { OpportunitySummary } from "./opportunity-summary";
import { OpportunitySource, isExampleSource } from "./opportunity-source";
import { OpportunityReport } from "./opportunity-report";

export async function OpportunityPost({ item, companyName, q, signedIn }: { item: PublicOpportunity; companyName?: string; q?: string; signedIn: boolean }) {
  const home = await getTranslations("communityHome"), t = await getTranslations("opportunities"), ux = await getTranslations("opportunityFeed");
  const href = opportunityHref(item.id, q);
  return <PublicTranslation contentType="opportunity" contentId={item.id} fields={{ title: item.title, summary: item.summary }}><article className="feed-post opportunity-post" aria-labelledby={`opportunity-${item.id}`}>
    <PostHeader type="opportunity" author={companyName || home("communityShared")} category={home("types.opportunity")} />
    <h2 id={`opportunity-${item.id}`}><Link href={href}><TranslatedText field="title" original={item.title} /></Link></h2>
    {isExampleSource(item.sourceUrl) && <p className="opportunity-synthetic-note">{ux("syntheticNotice")}</p>}
    <OpportunitySummary text={item.summary} />
    <TranslationControls /><p className="post-meta">{t("deadline")}: {item.deadline ?? t("unknown")}<br />{t(`deadlineStates.${item.deadlineState}`)}</p>
    <p className="post-meta">{t("lastCheckedAt")}: {item.lastCheckedAt ?? t("unknown")}</p>
    <footer className="post-actions"><Link href={href}><ArrowUpRight size={18} aria-hidden="true" />{home("postActions.details")}</Link>
      {item.companyId && <Link href={`/companies/${item.companyId}`}><Building2 size={18} aria-hidden="true" />{home("postActions.company")}</Link>}
      <OpportunitySource url={item.sourceUrl} />
    </footer>
    <OpportunityReport targetId={item.id} signedIn={signedIn} destination={`${href}#report-opportunity-${item.id}`} />
  </article></PublicTranslation>;
}
