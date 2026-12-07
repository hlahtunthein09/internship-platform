import Link from "next/link";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Lightbulb } from "lucide-react";
import { ScreenHeader } from "@/components/remaining-screens/screen";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { preparationTipDetail } from "@/lib/features/preparation/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { TipCard } from "@/components/preparation/tip-card";
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("preparation"); let item;
  try { item = await preparationTipDetail((await params).id); } catch (error) { if (error instanceof ContributionError && ["INVALID_INPUT", "NOT_FOUND"].includes(error.code)) notFound(); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <div className="remaining-screen"><Link href="/preparation" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{t("title")}</Link><ScreenHeader title={t("tipDetail")} description={t("peerNotice")} icon={<Lightbulb />} /><TipCard item={item} /></div>;
}
export default function PreparationTipPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<RemainingLoading />}><Content params={params} /></Suspense>;
}
