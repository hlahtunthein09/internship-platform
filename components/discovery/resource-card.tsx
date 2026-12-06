import type { ResourceDto } from "@/lib/features/discovery/dto";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen, BriefcaseBusiness, FileText, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
const categoryIcons = { "job-board": BriefcaseBusiness, preparation: BookOpen, guide: FileText, networking: Users };
export async function ResourceCard({ resource }: { resource: ResourceDto }) {
  const t = await getTranslations("resources");
  const Icon = categoryIcons[resource.category];
  return <article><Card className="student-list-card">
    <div className="student-list-identity"><span className="student-icon-tile"><Icon size={24} aria-hidden="true" /></span><div><h2>{resource.title}</h2><Badge variant="secondary" className="mt-2">{t(`categories.${resource.category}`)}</Badge></div></div>
    <p className="student-card-description">{resource.description}</p>
    <div className="student-list-footer"><span className="student-meta">{t("checkedDate")}: {resource.sourceCheckedAt ? new Date(resource.sourceCheckedAt).toISOString().slice(0, 10) : t("unknown")}</span><Button asChild><a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer">{t("sourceLink")}<ExternalLink aria-hidden="true" /></a></Button></div>
  </Card></article>;
}
