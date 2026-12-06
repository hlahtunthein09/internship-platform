import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ownSubmissions, ContributionError } from "@/lib/features/contributions/service.server";
import { SubmissionList } from "@/components/contributions/submission-list";

async function Content() {
  const t = await getTranslations("contributions");
  let items;
  try { items = await ownSubmissions(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p role="alert">{t("unavailable")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{t("myTitle")}</h1><Link href="/companies" className="underline">{t("browse")}</Link><p><Link href="/admin/experiences" className="underline">{t("adminLink")}</Link></p><SubmissionList initialItems={items} /></>;
}
export default function MyExperiencesPage() {
  return <><main className="shell-page space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>;
}
