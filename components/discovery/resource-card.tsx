import type { ResourceDto } from "@/lib/features/discovery/dto";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";

interface ResourceCardProps {
  resource: ResourceDto;
}

export async function ResourceCard({ resource }: ResourceCardProps) {
  const t = await getTranslations("resources");

  const categoryLabel = t(
    `categories.${resource.category}` as Parameters<typeof t>[0],
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{resource.title}</CardTitle>
          <Badge variant="secondary" className="shrink-0 text-xs">
            {categoryLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {resource.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2">
          {resource.sourceCheckedAt && (
            <span className="text-xs text-muted-foreground">
              {t("checkedDate")}:{" "}
              {new Date(resource.sourceCheckedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
          <a
            href={resource.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {t("sourceLink")}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
