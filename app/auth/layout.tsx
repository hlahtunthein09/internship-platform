import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { resolveLocale } from "@/lib/features/localization/contracts";
async function Language() {
  const t = await getTranslations("common");
  return <LocaleSwitcher locale={resolveLocale(await getLocale())} label={t("language")} />;
}
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <><div className="p-4"><Suspense fallback={<span aria-busy="true">…</span>}><Language /></Suspense></div><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></>;
}
