import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { listOpportunities } from "@/lib/features/opportunities/service.server";

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getTranslations("opportunities"), params = await searchParams;
  let items;
  try { items = await listOpportunities(params); }
  catch { return <p role="alert">{t("unavailable")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("title")}</h1><p>{t("notice")}</p>
    <p className="flex flex-wrap gap-4"><Link href="/opportunities/submit" className="underline">{t("share")}</Link><Link href="/my/opportunities" className="underline">{t("myTitle")}</Link></p>
    <form action="/opportunities" method="GET" className="flex gap-3"><label>{t("search")} <input name="q" maxLength={100} defaultValue={typeof params.q === "string" ? params.q : ""} className="border rounded p-2" /></label><button className="border rounded px-3">{t("search")}</button></form>
    <p>{t("boundedList")}</p>{!items.length && <p>{t("empty")}</p>}
    {items.map(item => <OpportunityCard key={item.id} item={item} />)}
  </>;
}
export default function OpportunitiesPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense></main></>;
}
