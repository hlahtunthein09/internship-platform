import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { listPublicFeed } from "@/lib/features/community/service.server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { createClient } from "@/lib/supabase/server";
import { CommunityComposer } from "@/components/community/composer";
import { CommunityFeed } from "@/components/community/feed";
import { FeedFilters } from "@/components/community/filters";

async function CommunityHome() {
  const t = await getTranslations("communityHome");
  const [feed, companyResult, auth] = await Promise.all([
    listPublicFeed(), listCompanies().then(result => ({ items: result.items.map(({ id, name }) => ({ id, name })), unavailable: false })).catch(() => ({ items: [], unavailable: true })), createClient(),
  ]);
  const { data } = await auth.auth.getClaims();
  return <main className="community-home">
    <header className="community-intro"><h1>{t("title")}</h1><p>{t("intro")}</p></header>
    <CommunityComposer signedIn={!!data?.claims} companies={companyResult.items} companiesUnavailable={companyResult.unavailable} />
    <FeedFilters />
    <CommunityFeed feed={feed} />
  </main>;
}
export default function Home() {
  return <Suspense fallback={<main className="community-home feed-loading" aria-busy="true"><p role="status">…</p><div /><div /><div /></main>}><CommunityHome /></Suspense>;
}
