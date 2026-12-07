import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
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
    return <ScreenPanel role="alert">{t("unavailable")}</ScreenPanel>;
  }
  return <><ScreenHeader title={t("myTitle")} /><Button asChild variant="outline"><Link href="/companies">{t("browse")}</Link></Button><SubmissionList initialItems={items} /></>;
}
export default function MyExperiencesPage() {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}><Content /></Suspense></main></>;
}
