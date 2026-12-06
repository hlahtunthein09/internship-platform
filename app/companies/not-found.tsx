"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("companies");
  return <div className="space-y-4"><h1 className="text-2xl font-bold">{t("notFound")}</h1><p>{t("notPublished")}</p><Link className="underline" href="/companies">{t("browse")}</Link></div>;
}
