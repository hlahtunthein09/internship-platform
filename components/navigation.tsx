import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { AuthButton } from "@/components/auth-button";

export async function Navigation() {
  const t = await getTranslations("nav");

  return (
    <nav className="w-full border-b border-border">
      <div className="max-w-5xl mx-auto flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-6">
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
        </div>
        <div className="flex items-center gap-3">
          <Link href="/my/experiences" className="text-sm underline">{t("myExperiences")}</Link>
          <ThemeSwitcher />
          <AuthButton />
        </div>
      </div>
    </nav>
  );
}
