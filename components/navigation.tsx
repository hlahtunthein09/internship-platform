import { Suspense } from "react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { resolveLocale } from "@/lib/features/localization/contracts";
import { AuthButton } from "@/components/auth-button";
import { ApplicationShell } from "@/components/application-shell";

export async function Navigation({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("communityHome"), shell = await getTranslations("shell"), common = await getTranslations("common");
  const locale = resolveLocale(await getLocale());
  const items = [
    { href: "/", label: t("nav.home"), icon: "home" },
    { href: "/opportunities", label: t("nav.internships"), icon: "briefcase" },
    { href: "/companies", label: t("nav.companies"), icon: "companies" },
    { href: "/support", label: t("nav.community"), icon: "support" },
    { href: "/preparation", label: t("nav.preparation"), icon: "book" },
  ];
  const context = <div className="community-context"><h2>{t("contextTitle")}</h2><p>{t("contextIntro")}</p>
    <Link href="/resources">{t("resourceDirectory")}</Link><Link href="/support/resources">{t("guidanceContacts")}</Link><Link href="/companies/suggest">{t("suggestCompany")}</Link>
    <h2>{t("beforeSharing")}</h2><p>{t("privacyNotice")}</p><p>{t("demoNotice")}</p>
  </div>;
  return <ApplicationShell items={items} labels={{ navigation: shell("navigation"), skip: shell("skip") }} context={context}
    controls={<><LocaleSwitcher locale={locale} label={common("language")} /><Suspense fallback={<span aria-busy="true">…</span>}><AuthButton /></Suspense></>}>
    {children}
  </ApplicationShell>;
}
