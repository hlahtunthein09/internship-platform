import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { TipForm } from "@/components/preparation/tip-form";
async function Content() {
  const t = await getTranslations("preparation");
  try { await requireActor(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("share")}</h1><TipForm /></>;
}
export default function ContributeTipPage() {
  return <Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense>;
}
