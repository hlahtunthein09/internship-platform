import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin, NotebookPen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCompany } from "@/lib/features/companies/service.server";
import { companyIdSchema } from "@/lib/features/companies/schemas";
import { companySearch, companyHref, type CompanyPageParams } from "@/lib/features/companies/navigation";
import { Button } from "@/components/ui/button";
import { ExperiencePost } from "./experience-post";
import "./company-ux.css";

export async function CompanyProfile({ id, searchParams }: { id: string; searchParams: Promise<CompanyPageParams> }) {
  if (!companyIdSchema.safeParse(id).success) notFound();
  const parsed = companySearch(await searchParams), q = parsed.success ? parsed.data.q : undefined;
  const t = await getTranslations("companies"), ux = await getTranslations("companyUX");
  const back = companyHref(undefined, q), contribution = companyHref(id, q, true);
  let result: Awaited<ReturnType<typeof getCompany>>;
  try { result = await getCompany(id); } catch { return <main className="shell-page companyux-page"><Link href={back} className="companyux-back"><ArrowLeft size={16} aria-hidden="true" />{t("back")}</Link><div className="companyux-state" role="alert"><p>{t("unavailable")}</p><a href={companyHref(id, q)}>{ux("retry")}</a></div></main>; }
  if (!result) notFound();
  const { company, experiences, experienceTotal } = result;
  const links = [[t("website"), company.websiteUrl], [t("careers"), company.careersUrl], [t("source"), company.sourceUrl]];
  return <main className="shell-page companyux-page">
    <Link href={back} className="companyux-back"><ArrowLeft size={16} aria-hidden="true" />{t("back")}</Link>
    <PublicTranslation contentType="company" contentId={company.id} fields={{ summary: company.summary, industry: company.industry }}><header className="companyux-profile-header">
      <h1>{company.name}</h1>
      <div className="companyux-profile-facts">{company.industry && <p><TranslatedText field="industry" original={company.industry} /></p>}{company.location && <p><MapPin size={16} aria-hidden="true" />{company.location}</p>}</div>
      <p className="companyux-body"><TranslatedText field="summary" original={company.summary} /></p><TranslationControls />
      <div className="companyux-profile-actions"><Button asChild><Link href={contribution}><NotebookPen size={18} aria-hidden="true" />{ux("share")}</Link></Button>{links.map(([label, url]) => url && <a key={label} className="companyux-external" href={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={16} aria-hidden="true" /></a>)}</div>
    </header></PublicTranslation>
    <div className="companyux-profile-content">
      <aside className="companyux-context"><h2>{ux("sourceContext")}</h2><p>{t("checked")}: {company.lastCheckedDate || t("unknown")}</p><p>{company.sourceUrl ? t("sourceProvided") : t("sourceMissing")}</p><p>{t("eligibility")}</p></aside>
      <section className="companyux-experiences" aria-labelledby="experiences-heading">
        <h2 id="experiences-heading">{t("experiences")}</h2><p className="companyux-meta">{t("experienceNotice")}</p>
        {!experiences.length ? <div className="companyux-state"><p>{t("emptyExperiences")}</p><Link href={contribution}>{ux("share")}</Link></div> : <>
          <p className="companyux-count">{t("experienceCount", { shown: experiences.length, count: experienceTotal })}</p>
          <div className="companyux-posts">{experiences.map(experience => <ExperiencePost key={experience.id} experience={experience} contributionHref={contribution} />)}</div>
        </>}
      </section>
    </div>
    <footer className="companyux-disclosure">{t("footer")}</footer>
  </main>;
}
