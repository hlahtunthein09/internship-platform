import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { PenLine } from "lucide-react";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { TipForm } from "@/components/preparation/tip-form";
import { authHref } from "@/lib/features/auth/navigation";
async function Content() {
  const t = await getTranslations("preparation");
  try { await requireActor(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", "/preparation/contribute")); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <div className="remaining-screen"><ScreenHeader title={t("share")} icon={<PenLine />} /><ScreenPanel><TipForm /></ScreenPanel></div>;
}
export default function ContributeTipPage() {
  return <Suspense fallback={<RemainingLoading />}><Content /></Suspense>;
}
