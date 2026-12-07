import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { Search, ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { listSupportResources } from "@/lib/features/support-resources/service.server";
import { supportResourceSearch, supportKinds } from "@/lib/features/support-resources/contracts";
import { supportResourcesHref } from "@/lib/features/support/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SupportNav } from "./support-pages";

export async function SupportResources({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getTranslations("supportResources"), ux = await getTranslations("supportUX"), community = await getTranslations("communityHome"), parsed = supportResourceSearch.safeParse(await searchParams);
  const filters = parsed.success ? parsed.data : {};
  let result: Awaited<ReturnType<typeof listSupportResources>> | undefined;
  if (parsed.success) { try { result = await listSupportResources(filters); } catch { /* Honest failure below. */ } }
  return <><header><h1>{t("title")}</h1><SupportNav resources /></header>
    <form action="/support/resources" method="GET" className="supportux-search" key={JSON.stringify(filters)}><label><span className="sr-only">{t("search")}</span><Search size={18} aria-hidden="true" /><Input type="search" name="q" maxLength={100} defaultValue={filters.q ?? ""} placeholder={t("search")} /></label>{filters.kind && <input type="hidden" name="kind" value={filters.kind} />}<Button type="submit">{ux("search")}</Button></form>
    <nav className="supportux-filters" aria-label={t("type")}>{(["all", ...supportKinds] as const).map(kind => <Link key={kind} href={supportResourcesHref({ q: filters.q, kind })} scroll={false} aria-current={(filters.kind ?? "all") === kind ? "page" : undefined}>{t(`kinds.${kind}`)}</Link>)}</nav>
    {!parsed.success ? <div className="supportux-state" role="alert"><p>{t("invalid")}</p><Link href="/support/resources">{ux("clearFilters")}</Link></div> : !result ? <div className="supportux-state" role="alert"><p>{t("unavailable")}</p><a href={supportResourcesHref(filters)}>{ux("retry")}</a></div> : !result.items.length ? <div className="supportux-state"><p>{t("empty")}</p><Link href="/support/resources">{ux("clearFilters")}</Link></div> : <>
      <p className="supportux-meta" role="status">{ux("resourceCount", { shown: result.items.length, total: result.total })}</p>
      <ul className="supportux-resources">{result.items.map(item => <PublicTranslation key={item.id} contentType="resource" contentId={item.id} fields={{ title: item.title, description: item.description }}><li><article><p className="supportux-meta">{t(`kinds.${item.kind}`)}</p><h2><TranslatedText field="title" original={item.title} /></h2><p className="supportux-resource-body"><TranslatedText field="description" original={item.description} /></p><TranslationControls /><p className="supportux-meta">{t("checked")}: {item.checkedDate ?? t("unknown")}</p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{t("source")}<ExternalLink size={16} aria-hidden="true" /></a></article></li></PublicTranslation>)}</ul>
    </>}
    <details className="supportux-about"><summary>{ux("sourceLimits")}</summary><p>{t("notice")}</p><p>{t("unknowns")}</p><p>{t("original")}</p><p>{community("demoNotice")}</p></details>
  </>;
}
