import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { OwnNavigation } from "@/components/remaining-screens/account-navigation";
import { ScreenPanel } from "@/components/remaining-screens/screen";

async function OwnArea({ children }: { children: React.ReactNode }) {
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    const t = await getTranslations("contributions");
    return <ScreenPanel role="alert">{t("unavailable")}</ScreenPanel>;
  }
  return <div className="remaining-screen"><OwnNavigation />{children}</div>;
}
export default function OwnLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p aria-busy="true">…</p>}><OwnArea>{children}</OwnArea></Suspense>;
}
