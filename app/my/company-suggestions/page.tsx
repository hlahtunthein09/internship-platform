import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { ownSuggestions } from "@/lib/features/suggestions/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { SuggestionShell } from "@/components/suggestions/page-shell";
import { SuggestionCard } from "@/components/suggestions/suggestion-card";
async function Content() {
  const t = await getTranslations("suggestions"); let items;
  try { items = await ownSuggestions(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <ScreenPanel role="alert">{t("errors.UNAVAILABLE")}</ScreenPanel>; }
  return <><ScreenHeader title={t("myTitle")} /><p className="workflow-note">{t("notice")}</p><Button asChild variant="outline"><Link href="/companies/suggest">{t("title")}</Link></Button><p className="workflow-meta">{t("bounded")}</p>{!items.length && <ScreenPanel className="workflow-empty">{t("empty")}</ScreenPanel>}
    {items.map(item => <ScreenPanel role="article" key={item.id}><SuggestionCard item={item} /></ScreenPanel>)}</>;
}
export default function OwnSuggestionsPage() { return <SuggestionShell><Content /></SuggestionShell>; }
