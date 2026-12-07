import Link from "next/link";
import { NotebookPen } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import type { ExperienceDto } from "@/lib/features/companies/dto";
import { PostHeader } from "@/components/community/post-parts";
import { ExperienceTranslation } from "@/components/companies/experience-translation";

export async function ExperiencePost({ experience, contributionHref }: { experience: ExperienceDto; contributionHref: string }) {
  const t = await getTranslations("companies"), ux = await getTranslations("companyUX"), languages = await getTranslations("contributions.languages"), locale = await getLocale();
  return <article className="feed-post" id={`experience-${experience.id}`}>
    <PostHeader type="experience" author={experience.isAnonymous ? t("anonymous") : experience.publicAuthorName} category={t("reported")} language={languages(experience.originalLanguage)} />
    <p className="post-meta companyux-period">{experience.occurredPeriod || t("periodMissing")}</p>
    <ExperienceTranslation compact key={`${experience.id}:${experience.contentVersion}:${locale}`} contentId={experience.id} originalText={experience.body} originalLanguage={experience.originalLanguage} originalVersion={experience.contentVersion} />
    <footer className="post-actions"><Link href={contributionHref}><NotebookPen size={18} aria-hidden="true" />{ux("share")}</Link></footer>
  </article>;
}
