import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { OpportunityManager } from "@/components/opportunities/opportunity-manager";
import { ownOpportunities } from "@/lib/features/opportunities/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
async function Content() {
  const t = await getTranslations("opportunities"); let items;
  try { items = await ownOpportunities(); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p role="alert">{t("unavailable")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{t("myTitle")}</h1><p className="flex gap-4"><Link className="underline" href="/opportunities/submit">{t("share")}</Link><Link className="underline" href="/admin/opportunities">{t("adminTitle")}</Link></p><OpportunityManager initialItems={items} /></>;
}
export default function MyOpportunitiesPage() {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>;
}
