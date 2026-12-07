import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import "@/components/remaining-screens/ux06.css";
import { ScreenHeader } from "@/components/remaining-screens/screen";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { authHref } from "@/lib/features/auth/navigation";
async function Content() {
  const t = await getTranslations("opportunities");
  let companies;
  try { await requireActor(); companies = (await listCompanies()).items.map(({ id, name }) => ({ id, name })); }
  catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", "/opportunities/submit"));
    return <p role="alert">{t("unavailable")}</p>;
  }
  return <><ScreenHeader title={t("share")} /><OpportunityForm companies={companies} /></>;
}
export default function SubmitOpportunityPage() {
  return <><main className="shell-page remaining-screen ux06-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>;
}
