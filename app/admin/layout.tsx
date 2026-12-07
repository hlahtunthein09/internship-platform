import "@/components/remaining-screens/ux06.css";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireAdmin, ContributionError } from "@/lib/features/contributions/service.server";
import { AdminNavigation } from "@/components/remaining-screens/account-navigation";
import { ScreenPanel } from "@/components/remaining-screens/screen";

async function AdminArea({ children }: { children: React.ReactNode }) {
  try { await requireAdmin(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    const t = await getTranslations("support");
    return <ScreenPanel role="alert">{t(error instanceof ContributionError && error.code === "FORBIDDEN" ? "errors.FORBIDDEN" : "errors.UNAVAILABLE")}</ScreenPanel>;
  }
  return <><AdminNavigation />{children}</>;
}
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="remaining-screen ux06-screen ux06-admin"><Suspense fallback={<RemainingLoading />}><AdminArea>{children}</AdminArea></Suspense></div>;
}
