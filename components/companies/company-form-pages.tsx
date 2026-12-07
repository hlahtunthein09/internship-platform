import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { getCompany } from "@/lib/features/companies/service.server";
import { companyIdSchema } from "@/lib/features/companies/schemas";
import { companySearch, companyHref, suggestionHref, type CompanyPageParams } from "@/lib/features/companies/navigation";
import { authHref } from "@/lib/features/auth/navigation";
import { ContributionForm } from "@/components/contributions/contribution-form";
import { SuggestionForm } from "@/components/suggestions/suggestion-form";
import "./company-ux.css";

export async function CompanyContribution({ id, searchParams }: { id: string; searchParams: Promise<CompanyPageParams> }) {
  if (!companyIdSchema.safeParse(id).success) notFound();
  const parsed = companySearch(await searchParams), q = parsed.success ? parsed.data.q : undefined;
  const t = await getTranslations("contributions"), ux = await getTranslations("companyUX"), back = companyHref(id, q), destination = companyHref(id, q, true);
  const backLink = <Link href={back} className="companyux-back"><ArrowLeft size={16} aria-hidden="true" />{t("back")}</Link>;
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", destination));
    return <main className="shell-page companyux-page">{backLink}<p role="alert" className="companyux-state">{t("unavailable")}</p></main>;
  }
  let result;
  try { result = await getCompany(id); } catch { return <main className="shell-page companyux-page">{backLink}<div role="alert" className="companyux-state"><p>{t("unavailable")}</p><a href={destination}>{ux("retry")}</a></div></main>; }
  if (!result) notFound();
  return <main className="shell-page companyux-page">{backLink}<header className="companyux-form-header"><h1>{t("shareTitle", { company: result.company.name })}</h1><p>{ux("contributionIntro")}</p></header><div className="companyux-form"><ContributionForm companyId={id} /></div></main>;
}

export async function CompanySuggestion({ searchParams }: { searchParams: Promise<CompanyPageParams> }) {
  const parsed = companySearch(await searchParams), q = parsed.success ? parsed.data.q : undefined;
  const t = await getTranslations("suggestions"), ux = await getTranslations("companyUX"), companies = await getTranslations("companies");
  const back = companyHref(undefined, q);
  const backLink = <Link href={back} className="companyux-back"><ArrowLeft size={16} aria-hidden="true" />{companies("back")}</Link>;
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", suggestionHref(q)));
    return <main className="shell-page companyux-page">{backLink}<p className="companyux-state" role="alert">{t("errors.UNAVAILABLE")}</p></main>;
  }
  return <main className="shell-page companyux-page">{backLink}<header className="companyux-form-header"><h1>{t("title")}</h1><p>{ux("suggestionIntro")}</p></header><div className="companyux-form"><SuggestionForm /></div><p className="companyux-disclosure">{companies("footer")}</p></main>;
}
