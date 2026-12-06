import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { ownPreparationTips } from "@/lib/features/preparation/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { TipCard } from "@/components/preparation/tip-card";
async function Content() {
  const t = await getTranslations("preparation"); let items;
  try { items = await ownPreparationTips(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("myTips")}</h1><Link href="/preparation/contribute" className="underline">{t("share")}</Link><p>{t("boundedTips")}</p>{!items.length && <p>{t("emptyTips")}</p>}{items.map(item => <TipCard key={item.id} item={item} status={item.status} />)}</>;
}
export default function OwnPreparationTipsPage() { return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>; }
