import { getTranslations } from "next-intl/server";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExperienceDto } from "@/lib/features/companies/dto";
import { ExperienceTranslation } from "./experience-translation";

export async function ExperienceCard({ experience }: { experience: ExperienceDto }) {
  const t = await getTranslations("companies"), languages = await getTranslations("contributions.languages");
  return (
    <article>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{experience.isAnonymous ? t("anonymous") : experience.publicAuthorName}</h3>
            <Badge variant="secondary">{t("reported")}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("language")}: {languages(experience.originalLanguage)}
            {experience.occurredPeriod ? ` · ${experience.occurredPeriod}` : ` · ${t("periodMissing")}`}
          </p>
        </CardHeader>
        <CardContent>
          <ExperienceTranslation key={`${experience.id}:${experience.contentVersion}`} contentId={experience.id}
            originalText={experience.body} originalLanguage={experience.originalLanguage} originalVersion={experience.contentVersion} />
        </CardContent>
      </Card>
    </article>
  );
}
