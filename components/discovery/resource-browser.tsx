import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { listResources } from "@/lib/features/discovery/service.server";
import { RESOURCE_CATEGORIES } from "@/lib/features/discovery/schemas";
import { discoveryFilters, resourcesHref, type DiscoveryParams } from "@/lib/features/discovery/navigation";
import { DiscoveryHeader } from "./discovery-header";
import "./discovery.css";

export async function ResourceBrowser({ searchParams }: { searchParams: Promise<DiscoveryParams> }) {
  const filters = discoveryFilters(await searchParams);
  const t = await getTranslations("discoveryUX"), resource = await getTranslations("resources");
  let result: Awaited<ReturnType<typeof listResources>> | undefined;
  try { result = await listResources(filters); } catch { /* Render a bounded failure, never a false empty state. */ }
  return <main className="shell-page discovery-page">
    <DiscoveryHeader section="resources" filters={filters} />
    <p className="discovery-intro">{resource("subtitle")}</p>
    <nav className="discovery-categories" aria-label={t("categories")}>
      <Link href={resourcesHref({ q: filters.q })} scroll={false} aria-current={!filters.category ? "page" : undefined}>{resource("allCategories")}</Link>
      {RESOURCE_CATEGORIES.map(category => <Link key={category} href={resourcesHref({ q: filters.q, category })} scroll={false} aria-current={filters.category === category ? "page" : undefined}>{resource(`categories.${category}`)}</Link>)}
    </nav>
    {!result ? <div className="discovery-state" role="alert"><p>{resource("error")}</p><a href={resourcesHref(filters)}>{t("retry")}</a></div> : !result.items.length ? <div className="discovery-state"><p>{resource("empty")}</p><Link href="/resources">{t("clearFilters")}</Link></div> : <>
      <p className="discovery-meta discovery-resource-count" role="status">{t("resourceCount", { shown: result.items.length, total: result.total })}</p>
      <ul className="discovery-resource-list">{result.items.map(item => <PublicTranslation key={item.id} contentType="resource" contentId={item.id} fields={{ title: item.title, description: item.description }}><li><article className="discovery-resource">
        <div><p className="discovery-meta">{resource(`categories.${item.category}`)}</p><h2><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer"><TranslatedText field="title" original={item.title} /><ExternalLink size={16} aria-hidden="true" /></a></h2><p className="discovery-body"><TranslatedText field="description" original={item.description} /></p><TranslationControls />
          <p className="discovery-meta">{resource("checkedDate")}: {item.sourceCheckedAt ? item.sourceCheckedAt.slice(0, 10) : resource("unknown")}</p>
        </div>
        <a className="discovery-resource-action" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{resource("sourceLink")}<ExternalLink size={16} aria-hidden="true" /></a>
      </article></li></PublicTranslation>)}</ul>
    </>}
    <footer className="discovery-disclosure"><p>{resource("disclaimer")}</p><p>{t("demoNotice")}</p></footer>
  </main>;
}
