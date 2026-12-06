import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Search, SquarePen } from "lucide-react";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { listOpportunities } from "@/lib/features/opportunities/service.server";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getTranslations("opportunities"), ui = await getTranslations("studentScreens"), params = await searchParams;
  let items: Awaited<ReturnType<typeof listOpportunities>> = [], unavailable = false;
  try { items = await listOpportunities(params); } catch { unavailable = true; }
  return <div className="student-list">
    <Card className="student-page-header">
      <div className="student-heading-row"><div><h1>{t("title")}</h1><p>{t("notice")}</p></div><Button asChild><Link href="/opportunities/submit"><SquarePen aria-hidden="true" />{t("share")}</Link></Button></div>
      <nav className="student-tabs" aria-label={ui("discoveryNavigation")}><Link href="/resources">{ui("resourcesBrowse")}</Link><Link href="/opportunities" aria-current="page">{ui("communityBrowse")}</Link></nav>
      <form action="/opportunities" method="GET" className="student-search"><label className="relative"><span className="sr-only">{t("search")}</span><Search size={18} aria-hidden="true" className="absolute left-3 top-3 text-muted-foreground" /><Input name="q" maxLength={100} defaultValue={typeof params.q === "string" ? params.q : ""} placeholder={t("search")} className="pl-10" /></label><Button type="submit">{t("search")}</Button></form>
    </Card>
    <div className="student-heading-row"><p className="student-meta">{t("boundedList")}</p><Link href="/my/opportunities" className="text-sm text-primary underline">{t("myTitle")}</Link></div>
    {unavailable ? <p role="alert" className="student-status">{t("unavailable")}</p> : !items.length ? <p className="student-status">{t("empty")}</p> : items.map(item => <OpportunityCard key={item.id} item={item} />)}
  </div>;
}
export default function OpportunitiesPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <main className="shell-page"><Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense></main>;
}
