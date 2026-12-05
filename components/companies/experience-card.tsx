import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExperienceDto } from "@/lib/features/companies/dto";
import { ExperienceTranslation } from "./experience-translation";

export function ExperienceCard({ experience }: { experience: ExperienceDto }) {
  return (
    <article>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{experience.publicAuthorName}</h3>
            <Badge variant="secondary">Student-reported</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Original language: {experience.originalLanguage === "unknown" ? "Unknown" : experience.originalLanguage}
            {experience.occurredPeriod ? ` · ${experience.occurredPeriod}` : " · Period not provided"}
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
