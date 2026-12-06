import Link from "next/link";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { resolveLocale } from "@/lib/features/localization/contracts";
import { getTranslations, getLocale } from "next-intl/server";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { AuthButton } from "@/components/auth-button";

export async function Navigation() {
  const t = await getTranslations("nav");

  const locale = resolveLocale(await getLocale()), common = await getTranslations("common");
  return (
    <nav className="w-full border-b border-border">
      <div className="max-w-5xl mx-auto flex flex-wrap gap-3 items-center justify-between min-h-14 px-4 py-2">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="font-semibold text-foreground">
            {t("brand")}
          </Link>
          <Link
            href="/resources"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {t("resources")}
          </Link>
          <Link
            href="/companies"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {t("companies")}
          </Link>
          <Link href="/opportunities" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("opportunities")}</Link>
          <Link href="/support" className="text-sm underline">{t("support")}</Link>
          <Link href="/companies/suggest" className="text-sm underline">{t("suggestCompany")}</Link>
          <Link href="/support/resources" className="text-sm underline">{t("supportResources")}</Link>
          <Link href="/preparation" className="text-sm underline">{t("preparation")}</Link>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LocaleSwitcher locale={locale} label={common("language")} />
          <Link href="/my/experiences" className="text-sm underline">{t("myExperiences")}</Link>
          <ThemeSwitcher />
          <AuthButton />
        </div>
      </div>
    </nav>
  );
}
