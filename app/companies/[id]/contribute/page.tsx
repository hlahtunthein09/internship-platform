import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect, notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { getCompany } from "@/lib/features/companies/service.server";
import { ContributionForm } from "@/components/contributions/contribution-form";
import { authHref } from "@/lib/features/auth/navigation";
import { Card } from "@/components/ui/card";
import "@/components/student-screens/company-screens.css";

export default async function ContributePage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("contributions");
  const { id } = await params;
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", `/companies/${id}/contribute`));
    return <p>{t("unavailable")}</p>;
  }
  let result;
  try { result = await getCompany(id); } catch { return <p>{t("unavailable")}</p>; }
  if (!result) notFound();
  return <div className="company-screen"><Link href={`/companies/${id}`} className="company-back"><ArrowLeft size={16} aria-hidden="true" />{t("back")}</Link><Card className="student-page-header contribution-page-header"><h1>{t("shareTitle", { company: result.company.name })}</h1></Card><ContributionForm companyId={id} /></div>;
}
