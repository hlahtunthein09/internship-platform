"use client";
import Link from "next/link";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { PublicPost } from "@/lib/features/support/dto";
import { ReportControl } from "@/components/reports/report-control";
export function PostCard({ item, reply = false }: { item: PublicPost; reply?: boolean }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("support");
  return <ScreenPanel role="article">
    {item.title && <h2 className="workflow-card-title"><Link href={`/support/${item.id}`} className="text-primary underline-offset-4 hover:underline">{item.title}</Link></h2>}
    <div className="workflow-meta"><span>{item.isAnonymous ? t("anonymous") : item.authorName}</span><Badge variant="secondary">{t("community")}</Badge><span>{t("language")}: {languages(item.originalLanguage)}</span></div>
    <p className="whitespace-pre-wrap">{item.body}</p>
    <ReportControl targetType={reply ? "reply" : "discussion"} targetId={item.id} />
  </ScreenPanel>;
}
