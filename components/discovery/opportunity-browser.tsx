import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { listOpportunities, getOpportunity } from "@/lib/features/opportunities/service.server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { discoveryFilters, opportunityHref, type DiscoveryParams } from "@/lib/features/discovery/navigation";
import { DiscoveryHeader } from "./discovery-header";
import { OpportunityDetail } from "./opportunity-detail";
import { ResultsPane } from "./results-pane";
import "./discovery.css";

export async function OpportunityBrowser({ id, searchParams }: { id?: string; searchParams: Promise<DiscoveryParams> }) {
  if (id && !z.uuid().safeParse(id).success) notFound();
  const { q } = discoveryFilters(await searchParams);
  const t = await getTranslations("discoveryUX"), source = await getTranslations("opportunities");
  const [results, detail, companies] = await Promise.allSettled([
    listOpportunities({ ...(q ? { q } : {}) }),
    id ? getOpportunity(id) : Promise.resolve(undefined),
    listCompanies(),
  ]);
  if (id && detail.status === "fulfilled" && !detail.value) notFound();
  const items = results.status === "fulfilled" ? results.value : [];
  const selected = id ? detail.status === "fulfilled" ? detail.value : undefined : items[0];
  const companyNames = new Map(companies.status === "fulfilled" ? companies.value.items.map(company => [company.id, company.name]) : []);
  const back = opportunityHref(undefined, q), retry = opportunityHref(id, q);
  return <main className="shell-page discovery-page" data-detail-route={!!id}>
    <DiscoveryHeader section="opportunities" filters={{ q }} />
    <div className="discovery-mobile-back"><Link href={back}><ArrowLeft size={16} aria-hidden="true" />{t("backResults")}</Link></div>
    <div className="discovery-split">
      <ResultsPane query={q ?? ""} selectedId={selected?.id} label={t("results")}>
        <div className="discovery-results-heading"><h2>{t("results")}</h2>{results.status === "fulfilled" && <p className="discovery-meta">{t("opportunityCount", { count: items.length })}</p>}</div>
        {results.status === "rejected" ? <div role="alert" className="discovery-state"><p>{source("unavailable")}</p><a href={retry}>{t("retry")}</a></div> : !items.length ? <div className="discovery-state"><p>{t("emptyOpportunities")}</p><Link href="/opportunities">{t("clearSearch")}</Link></div> : <ul className="discovery-result-list">
          {items.map(item => <li key={item.id}><Link href={opportunityHref(item.id, q)} prefetch={false} aria-current={selected?.id === item.id ? "page" : undefined} className="discovery-result">
            <BriefcaseBusiness size={20} aria-hidden="true" />
            <div><h3>{item.title}</h3>{item.companyId && companyNames.has(item.companyId) && <p className="discovery-result-company">{companyNames.get(item.companyId)}</p>}
              <p className="discovery-excerpt">{item.summary}</p>
              {item.sourceUrl && <p className="discovery-meta">{t("sourceHost", { host: new URL(item.sourceUrl).hostname })}</p>}
              <p className="discovery-meta">{item.deadline ? t("deadlineValue", { date: item.deadline }) : t("deadlineUnknown")}</p>
              {item.deadlineState === "expired" && <p className="discovery-expired">{t("expired")}</p>}
            </div>
          </Link></li>)}
        </ul>}
      </ResultsPane>
      <div className="discovery-detail-pane" key={selected?.id ?? "unavailable"} tabIndex={0} role="region" aria-label={t("details")}>
        {id && selected && results.status === "fulfilled" && !items.some(item => item.id === id) && <p className="discovery-context-note">{t("outsideResults")} <Link href={back}>{t("backResults")}</Link></p>}
        {selected ? <OpportunityDetail item={selected} companyName={selected.companyId ? companyNames.get(selected.companyId) : undefined} /> : id && detail.status === "rejected" ? <div className="discovery-state" role="alert"><p>{source("unavailable")}</p><a href={retry}>{t("retry")}</a></div> : <div className="discovery-state discovery-selection-note"><p>{t("selectOpportunity")}</p></div>}
      </div>
    </div>
    <details className="discovery-disclosure"><summary>{t("aboutListings")}</summary><p>{source("notice")}</p><p>{t("demoNotice")}</p></details>
  </main>;
}
