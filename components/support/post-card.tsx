"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { PublicPost } from "@/lib/features/support/dto";
import { ReportControl } from "@/components/reports/report-control";
export function PostCard({ item, reply = false }: { item: PublicPost; reply?: boolean }) {
  const languages = useTranslations("contributions.languages");
  const t = useTranslations("support");
  return <article className="border rounded p-4 space-y-2">
    {item.title && <h2 className="text-xl font-semibold"><Link href={`/support/${item.id}`} className="underline">{item.title}</Link></h2>}
    <p>{item.isAnonymous ? t("anonymous") : item.authorName} · {t("community")} · {t("language")}: {languages(item.originalLanguage)}</p>
    <p className="whitespace-pre-wrap">{item.body}</p>
    <ReportControl targetType={reply ? "reply" : "discussion"} targetId={item.id} />
  </article>;
}
