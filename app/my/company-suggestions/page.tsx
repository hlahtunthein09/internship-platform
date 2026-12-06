import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { ownSuggestions } from "@/lib/features/suggestions/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { SuggestionShell } from "@/components/suggestions/page-shell";
import { SuggestionCard } from "@/components/suggestions/suggestion-card";
async function Content() {
  const t = await getTranslations("suggestions"); let items;
  try { items = await ownSuggestions(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("myTitle")}</h1><p>{t("notice")}</p><Link href="/companies/suggest" className="underline">{t("title")}</Link><p>{t("bounded")}</p>{!items.length && <p>{t("empty")}</p>}
    {items.map(item => <article key={item.id} className="border rounded p-4"><SuggestionCard item={item} /></article>)}</>;
}
export default function OwnSuggestionsPage() { return <SuggestionShell><Content /></SuggestionShell>; }
