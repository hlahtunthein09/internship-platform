import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { suggestionQueue } from "@/lib/features/suggestions/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { SuggestionShell } from "@/components/suggestions/page-shell";
import { SuggestionManager } from "@/components/suggestions/suggestion-manager";
async function Content() {
  const t = await getTranslations("suggestions"); let items;
  try { items = await suggestionQueue(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect("/auth/login"); return <p role="alert">{t("errors.FORBIDDEN")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("adminTitle")}</h1><SuggestionManager initialItems={items} /></>;
}
export default function AdminSuggestionsPage() { return <SuggestionShell><Content /></SuggestionShell>; }
