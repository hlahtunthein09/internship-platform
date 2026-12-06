"use client";
import Link from "next/link";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { ReportControl } from "@/components/reports/report-control";
import type { PublicTip } from "@/lib/features/preparation/contracts";
export function TipCard({ item, status }: { item: PublicTip; status?: "published" | "hidden" }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("preparation");
  return <ScreenPanel role="article" id={`tip-${item.id}`}><div className="workflow-meta"><span>{item.isAnonymous ? t("anonymous") : item.authorName}</span><Badge variant="secondary">{t("peerTip")}</Badge><span>{languages(item.originalLanguage)}</span></div>
    <p className="whitespace-pre-wrap">{item.body}</p>{status && <Badge variant="outline" className="justify-self-start">{t(`statuses.${status}`)}</Badge>}
    {status !== "hidden" && <><Link className="text-primary underline-offset-4 hover:underline" href={`/preparation/tips/${item.id}`}>{t("permalink")}</Link><ReportControl targetType="preparation_tip" targetId={item.id} /></>}
  </ScreenPanel>;
}
