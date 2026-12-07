import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { listOpportunities, getOpportunity } from "@/lib/features/opportunities/service.server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { requireActor } from "@/lib/features/contributions/service.server";
import { discoveryFilters, opportunityHref, type DiscoveryParams } from "@/lib/features/discovery/navigation";
import { DiscoveryHeader } from "./discovery-header";
import { OpportunityDetail } from "./opportunity-detail";
import { OpportunityPost } from "./opportunity-post";
import "./discovery.css";
import "./opportunity-feed.css";

export async function OpportunityBrowser({ id, searchParams }: { id?: string; searchParams: Promise<DiscoveryParams> }) {
  if (id && !z.uuid().safeParse(id).success) notFound();
  const { q } = discoveryFilters(await searchParams);
  const t = await getTranslations("discoveryUX"), source = await getTranslations("opportunities");
  const [results, detail, companies, actor] = await Promise.allSettled([
    id ? Promise.resolve([]) : listOpportunities({ ...(q ? { q } : {}) }),
    id ? getOpportunity(id) : Promise.resolve(undefined),
    listCompanies(), requireActor(),
  ]);
  if (id && detail.status === "fulfilled" && !detail.value) notFound();
  const items = results.status === "fulfilled" ? results.value : [];
  const selected = detail.status === "fulfilled" ? detail.value : undefined;
  const companyNames = new Map(companies.status === "fulfilled" ? companies.value.items.map(company => [company.id, company.name]) : []);
  const back = opportunityHref(undefined, q), retry = opportunityHref(id, q), signedIn = actor.status === "fulfilled";
  return <main className="shell-page discovery-page opportunity-feed-page" data-detail-route={!!id}>
    <DiscoveryHeader section="opportunities" filters={{ q }} />
    {id ? <>
      <Link className="opportunity-back" href={back}><ArrowLeft size={16} aria-hidden="true" />{t("backResults")}</Link>
      {selected ? <OpportunityDetail item={selected} companyName={selected.companyId ? companyNames.get(selected.companyId) : undefined} q={q} signedIn={signedIn} /> : <div className="discovery-state" role="alert"><p>{source("unavailable")}</p><a href={retry}>{t("retry")}</a></div>}
    </> : <section className="community-feed opportunity-post-feed" aria-label={t("results")}>
      {results.status === "rejected" ? <div role="alert" className="discovery-state"><p>{source("unavailable")}</p><a href={retry}>{t("retry")}</a></div> : !items.length ? <div className="discovery-state"><p>{t("emptyOpportunities")}</p><Link href="/opportunities">{t("clearSearch")}</Link></div> : <>
        <p className="post-meta">{t("opportunityCount", { count: items.length })}</p>
        {items.map(item => <OpportunityPost key={item.id} item={item} companyName={item.companyId ? companyNames.get(item.companyId) : undefined} q={q} signedIn={signedIn} />)}
      </>}
    </section>}
    <details className="discovery-disclosure"><summary>{t("aboutListings")}</summary><p>{source("notice")}</p><p>{t("demoNotice")}</p></details>
  </main>;
}
