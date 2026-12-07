import { ScreenHeader } from "@/components/remaining-screens/screen";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { SuggestionForm } from "@/components/suggestions/suggestion-form";
import { authHref } from "@/lib/features/auth/navigation";
async function Content() {
  const t = await getTranslations("suggestions");
  try { await requireActor(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", "/companies/suggest")); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <div className="remaining-screen"><ScreenHeader title={t("title")} /><SuggestionForm /></div>;
}
export default function SuggestCompanyPage() { return <Content />; }
