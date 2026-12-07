"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Suggestion } from "@/lib/features/suggestions/dto";
export function SuggestionCard({ item }: { item: Suggestion }) {
  const t = useTranslations("suggestions");
  return <div className="space-y-2"><h2 className="text-xl font-semibold">{item.name}</h2><p>{item.location}</p><p>{t("website")}: {item.websiteUrl ?? t("unknown")}</p>
    <p>{t("status")}: <strong data-status={item.status}>{t(`statuses.${item.status}`)}</strong></p>
    {item.resolvedCompanyId && <Link className="underline" href={`/companies/${item.resolvedCompanyId}`}>{t("resolved")}</Link>}
    {item.status === "approved" && !item.resolvedCompanyId && <p>{t("resolvedUnavailable")}</p>}
  </div>;
}
