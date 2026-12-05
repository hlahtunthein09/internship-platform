import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { getCompany } from "@/lib/features/companies/service.server";
import { ContributionForm } from "@/components/contributions/contribution-form";

export default async function ContributePage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("contributions");
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p>{t("unavailable")}</p>;
  }
  const { id } = await params;
  let result;
  try { result = await getCompany(id); } catch { return <p>{t("unavailable")}</p>; }
  if (!result) notFound();
  return <><Link href={`/companies/${id}`} className="underline">{t("back")}</Link><h1 className="text-2xl font-bold my-5">{t("shareTitle", { company: result.company.name })}</h1><ContributionForm companyId={id} /></>;
}
