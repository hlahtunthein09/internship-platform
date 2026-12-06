import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCompany } from "@/lib/features/companies/service.server";
import { companyIdSchema } from "@/lib/features/companies/schemas";
import { ExperienceCard } from "@/components/companies/experience-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import "@/components/student-screens/company-screens.css";

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("companies");
  const { id } = await params;
  if (!companyIdSchema.safeParse(id).success) notFound();
  let result: Awaited<ReturnType<typeof getCompany>>;
  try { result = await getCompany(id); } catch {
    return <Card className="student-section" role="alert">{t("unavailable")}</Card>;
  }
  if (!result) notFound();
  const { company, experiences, experienceTotal } = result;
  const contributionText = await getTranslations("contributions");
  const links = [[t("website"), company.websiteUrl], [t("careers"), company.careersUrl], [t("source"), company.sourceUrl]];
  return (
    <div className="company-screen">
      <Link href="/companies" className="company-back"><ArrowLeft size={16} aria-hidden="true" />{t("back")}</Link>
      <Card className="student-page-header company-hero">
        <header className="company-hero-identity">
          <span className="student-icon-tile" aria-hidden="true"><Image src="/design/ui03/company-building.svg" width={28} height={28} alt="" /></span>
          <div><h1>{company.name}</h1><p className="company-hero-industry">{company.industry}</p><p className="company-location"><MapPin size={14} aria-hidden="true" />{company.location}</p></div>
        </header>
        <div className="company-hero-summary"><p>{company.summary}</p></div>
        {links.some(([, url]) => url) && <div className="company-source-links">{links.map(([label, url]) => url && <Button key={label} asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={14} aria-hidden="true" /></a></Button>)}</div>}
      </Card>
      <div className="student-detail-grid">
        <section aria-labelledby="experiences-heading" className="company-experience-list">
          <div className="company-section-heading"><h2 id="experiences-heading">{t("experiences")}</h2><Button asChild><Link href={`/companies/${company.id}/contribute`}>{contributionText("shareLink")}</Link></Button></div>
          <p className="company-notice">{t("experienceNotice")}</p>
          {experiences.length === 0 ? <Card className="student-section">{t("emptyExperiences")}</Card> : <>
            <p className="company-result-count">{t("experienceCount", { shown: experiences.length, count: experienceTotal })}</p>
            <div className="company-experience-cards">{experiences.map(experience => <ExperienceCard key={experience.id} experience={experience} />)}</div>
          </>}
        </section>
        <aside className="company-context-rail">
          <Card className="student-section company-context-card">
            <div className="company-context-heading"><ShieldCheck size={20} aria-hidden="true" /><h2>{t("context")}</h2></div>
            <Badge variant="secondary">{t("checked")}: {company.lastCheckedDate ?? t("unknown")}</Badge>
            <p>{company.sourceUrl ? t("sourceProvided") : t("sourceMissing")}</p>
            <p className="company-eligibility">{t("eligibility")}</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
