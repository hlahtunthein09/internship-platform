import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { Building2, MapPin, Search, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { companySearch, companyHref, suggestionHref, type CompanyPageParams } from "@/lib/features/companies/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import "./company-ux.css";

export async function CompanyDirectory({ searchParams }: { searchParams: Promise<CompanyPageParams> }) {
  const t = await getTranslations("companies"), ux = await getTranslations("companyUX");
  const parsed = companySearch(await searchParams), q = parsed.success ? parsed.data.q : undefined;
  let result: Awaited<ReturnType<typeof listCompanies>> | undefined;
  if (parsed.success) { try { result = await listCompanies(parsed.data); } catch { /* Safe unavailable state below. */ } }
  return <main className="shell-page companyux-page">
    <header className="companyux-directory-header">
      <div className="companyux-heading-row"><h1>{ux("title")}</h1><Button asChild variant="outline"><Link href={suggestionHref(q)}><Plus size={18} aria-hidden="true" />{ux("suggest")}</Link></Button></div>
      <p className="companyux-intro">{t("notice")}</p>
      <form action="/companies" method="GET" className="companyux-search" key={q ?? ""}>
        <label><span className="sr-only">{t("search")}</span><Search size={18} aria-hidden="true" /><Input type="search" name="q" maxLength={100} defaultValue={q ?? ""} placeholder={t("search")} /></label><Button type="submit">{ux("search")}</Button>
      </form>
    </header>
    {!parsed.success ? <div className="companyux-state" role="alert"><p>{t("invalid")}</p><Link href="/companies">{ux("clearSearch")}</Link></div> : !result ? <div className="companyux-state" role="alert"><p>{t("unavailable")}</p><a href={companyHref(undefined, q)}>{ux("retry")}</a></div> : !result.items.length ? <div className="companyux-state"><p>{t("empty")}</p><Link href="/companies">{ux("clearSearch")}</Link><Link href={suggestionHref(q)}>{ux("suggest")}</Link></div> : <>
      <p role="status" className="companyux-count">{t("count", { count: result.total, shown: result.items.length })}</p>
      <ul className="companyux-list">{result.items.map(company => <PublicTranslation key={company.id} contentType="company" contentId={company.id} fields={{ summary: company.summary, industry: company.industry }}><li><Link href={companyHref(company.id, q)} prefetch={false} className="companyux-row">
        <Building2 size={22} aria-hidden="true" /><div><h2>{company.name}</h2>
          <div className="companyux-row-facts">{company.industry && <span><TranslatedText field="industry" original={company.industry} /></span>}{company.location && <span><MapPin size={14} aria-hidden="true" />{company.location}</span>}</div>
          <p className="companyux-excerpt"><TranslatedText field="summary" original={company.summary} /></p>
        </div>
      </Link><TranslationControls /></li></PublicTranslation>)}</ul>
    </>}
    <footer className="companyux-disclosure">{t("footer")}</footer>
  </main>;
}
