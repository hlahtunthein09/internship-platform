import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCompany } from "@/lib/features/companies/service.server";
import { companyIdSchema } from "@/lib/features/companies/schemas";
import { ExperienceCard } from "@/components/companies/experience-card";

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("companies");
  const { id } = await params;
  if (!companyIdSchema.safeParse(id).success) notFound();
  let result: Awaited<ReturnType<typeof getCompany>>;
  try { result = await getCompany(id); } catch {
    return <p role="alert">{t("unavailable")}</p>;
  }
  if (!result) notFound();
  const { company, experiences, experienceTotal } = result;
  const contributionText = await getTranslations("contributions");
  const links = [[t("website"), company.websiteUrl], [t("careers"), company.careersUrl], [t("source"), company.sourceUrl]];
  return (
    <>
      <Link href="/companies" className="text-sm underline underline-offset-4">{t("back")}</Link>
      <header className="mt-6 mb-8 space-y-3">
        <h1 className="text-2xl font-bold">{company.name}</h1>
        <p className="text-muted-foreground">{company.industry} · {company.location}</p>
        <p className="leading-relaxed whitespace-pre-wrap">{company.summary}</p>
        <p className="text-sm text-muted-foreground">{t("context")} {company.sourceUrl ? t("sourceProvided") : t("sourceMissing")} {t("checked")}: {company.lastCheckedDate ?? t("unknown")}.</p>
        <div className="flex flex-wrap gap-4">{links.map(([label, url]) => url && <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">{label}</a>)}</div>
        <p className="text-sm text-muted-foreground">{t("eligibility")}</p>
      </header>
      <section aria-labelledby="experiences-heading">
        <h2 id="experiences-heading" className="text-xl font-semibold mb-2">{t("experiences")}</h2>
        <p className="mb-4"><Link href={`/companies/${company.id}/contribute`} className="underline">{contributionText("shareLink")}</Link></p>
        <p className="text-sm text-muted-foreground mb-5">{t("experienceNotice")}</p>
        {experiences.length === 0 ? <p>{t("emptyExperiences")}</p> : <>
          <p className="text-sm text-muted-foreground mb-4">{t("experienceCount", { shown: experiences.length, count: experienceTotal })}</p>
          <div className="space-y-4">{experiences.map(experience => <ExperienceCard key={experience.id} experience={experience} />)}</div>
        </>}
      </section>
    </>
  );
}
