"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export default function CompanyError() {
  const t = useTranslations("companies");
  return <div role="alert" className="space-y-4"><h1 className="text-xl font-semibold">{t("unavailable")}</h1><Link className="underline" href="/companies">{t("back")}</Link></div>;
}
