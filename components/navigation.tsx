import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { resolveLocale } from "@/lib/features/localization/contracts";
import { AuthButton } from "@/components/auth-button";
import { ApplicationShell } from "@/components/application-shell";

export async function Navigation({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("nav");
  const shell = await getTranslations("shell");
  const common = await getTranslations("common");
  const locale = resolveLocale(await getLocale());
  const ui = await getTranslations("ui04");
  const items = [
    { href: "/", label: t("home"), icon: "home" },
    { href: "/protected", label: ui("account"), icon: "account" },
    { href: "/resources", label: t("resources"), icon: "search" },
    { href: "/opportunities", label: t("opportunities"), icon: "briefcase" },
    { href: "/companies", label: t("companies"), icon: "companies" },
    { href: "/my/experiences", label: t("myExperiences"), icon: "experiences" },
    { href: "/preparation", label: t("preparation"), icon: "book" },
    { href: "/support", label: t("support"), icon: "support" },
    { href: "/support/resources", label: t("supportResources"), icon: "contacts" },
    { href: "/companies/suggest", label: t("suggestCompany"), icon: "suggest" },
  ];
  return <ApplicationShell items={items} labels={{ toggle: shell("toggle"), navigation: shell("navigation"), skip: shell("skip"), share: shell("share"), shareHint: shell("shareHint") }}
    controls={<><LocaleSwitcher locale={locale} label={common("language")} /><Suspense fallback={<span aria-busy="true">…</span>}><AuthButton /></Suspense></>}>
    {children}
  </ApplicationShell>;
}
