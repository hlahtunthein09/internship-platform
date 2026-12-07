"use client";
import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { ScreenPanel } from "@/components/remaining-screens/screen";
import { PostHeader } from "@/components/community/post-parts";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { ReportControl } from "@/components/reports/report-control";
import type { PublicTip } from "@/lib/features/preparation/contracts";
export function TipCard({ item, status }: { item: PublicTip; status?: "published" | "hidden" }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("preparation");
  return <PublicTranslation contentType="tip" contentId={item.id} fields={{ body: item.body }} originalLanguage={item.originalLanguage} eligible={status !== "hidden"}><ScreenPanel role="article" className="ux06-tip" id={`tip-${item.id}`}><PostHeader type="tip" author={item.isAnonymous ? t("anonymous") : item.authorName ?? t("peerTip")} category={t("peerTip")} language={languages(item.originalLanguage)} />
    <p className="whitespace-pre-wrap"><TranslatedText field="body" original={item.body} /></p><TranslationControls />{status && <Badge variant="outline" data-status={status} className="justify-self-start">{t(`statuses.${status}`)}</Badge>}
    {status !== "hidden" && <div className="ux06-tip-actions"><Link className="text-primary underline-offset-4 hover:underline" href={`/preparation/tips/${item.id}`}>{t("permalink")}</Link><ReportControl targetType="preparation_tip" targetId={item.id} /></div>}
  </ScreenPanel></PublicTranslation>;
}
