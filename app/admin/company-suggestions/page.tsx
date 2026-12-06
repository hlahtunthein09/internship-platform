import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { suggestionQueue } from "@/lib/features/suggestions/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { SuggestionShell } from "@/components/suggestions/page-shell";
import { SuggestionManager } from "@/components/suggestions/suggestion-manager";
async function Content() {
  const t = await getTranslations("suggestions"); let items;
  try { items = await suggestionQueue(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <ScreenPanel role="alert">{t("errors.FORBIDDEN")}</ScreenPanel>; }
  return <><ScreenHeader title={t("adminTitle")} /><SuggestionManager initialItems={items} /></>;
}
export default function AdminSuggestionsPage() { return <SuggestionShell><Content /></SuggestionShell>; }
