import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { moderationQueue, ContributionError } from "@/lib/features/contributions/service.server";
import { SubmissionList } from "@/components/contributions/submission-list";

async function Content() {
  const t = await getTranslations("contributions");
  let items;
  try { items = await moderationQueue("pending"); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <p role="alert">{t("adminDenied")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{t("adminTitle")}</h1><p>{t("reviewNotice")}</p><SubmissionList initialItems={items} admin /></>;
}
export default function ModerationPage() {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense></main></>;
}
