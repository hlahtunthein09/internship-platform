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
  return <div className="remaining-screen"><AdminNavigation />{children}</div>;
}
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p aria-busy="true">…</p>}><AdminArea>{children}</AdminArea></Suspense>;
}
