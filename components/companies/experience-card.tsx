import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExperienceDto } from "@/lib/features/companies/dto";
import { ExperienceTranslation } from "./experience-translation";
import "@/components/student-screens/company-screens.css";

export async function ExperienceCard({ experience }: { experience: ExperienceDto }) {
  const t = await getTranslations("companies"), languages = await getTranslations("contributions.languages");
  return (
    <article>
      <Card className="company-experience-card">
        <CardHeader className="experience-card-header">
          <div className="experience-identity">
            {experience.isAnonymous && <span className="experience-avatar" aria-hidden="true"><Image src="/design/ui03/experience-anonymous.svg" width={20} height={20} alt="" /></span>}
            <div><h3>{experience.isAnonymous ? t("anonymous") : experience.publicAuthorName}</h3>
              <p>{t("language")}: {languages(experience.originalLanguage)}{experience.occurredPeriod ? ` · ${experience.occurredPeriod}` : ` · ${t("periodMissing")}`}</p>
            </div>
          </div>
          <Badge variant="secondary">{t("reported")}</Badge>
        </CardHeader>
        <CardContent>
          <ExperienceTranslation key={`${experience.id}:${experience.contentVersion}`} contentId={experience.id}
            originalText={experience.body} originalLanguage={experience.originalLanguage} originalVersion={experience.contentVersion} />
        </CardContent>
      </Card>
    </article>
  );
}
