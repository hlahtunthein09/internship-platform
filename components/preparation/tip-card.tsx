"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ReportControl } from "@/components/reports/report-control";
import type { PublicTip } from "@/lib/features/preparation/contracts";
export function TipCard({ item, status }: { item: PublicTip; status?: "published" | "hidden" }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("preparation");
  return <article id={`tip-${item.id}`} className="border rounded p-4 space-y-2"><p>{item.isAnonymous ? t("anonymous") : item.authorName} · {t("peerTip")} · {languages(item.originalLanguage)}</p>
    <p className="whitespace-pre-wrap">{item.body}</p>{status && <p>{t(`statuses.${status}`)}</p>}
    {status !== "hidden" && <><Link className="underline" href={`/preparation/tips/${item.id}`}>{t("permalink")}</Link><ReportControl targetType="preparation_tip" targetId={item.id} /></>}
  </article>;
}
