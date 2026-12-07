import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { moderationQueue, ContributionError } from "@/lib/features/contributions/service.server";
import { SubmissionList } from "@/components/contributions/submission-list";

async function Content() {
  const t = await getTranslations("contributions");
  let items;
  try { items = await moderationQueue("pending"); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login");
    return <ScreenPanel role="alert">{t("adminDenied")}</ScreenPanel>;
  }
  return <><ScreenHeader title={t("adminTitle")} /><p className="workflow-note">{t("reviewNotice")}</p><SubmissionList initialItems={items} admin /></>;
}
export default function ModerationPage() {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>;
}
