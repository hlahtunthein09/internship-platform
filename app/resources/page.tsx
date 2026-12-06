import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { listResources } from "@/lib/features/discovery/service.server";
import { resourceSearchSchema } from "@/lib/features/discovery/schemas";
import { ResourceCard } from "@/components/discovery/resource-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ResourcesPageProps { searchParams: Promise<{ q?: string; category?: string }> }
async function ResourcesContent({ searchParams }: ResourcesPageProps) {
  const params = await searchParams;
  const t = await getTranslations("resources"), ui = await getTranslations("studentScreens");
  const parsed = resourceSearchSchema.safeParse(params);
  const filters = parsed.success ? parsed.data : {};
  let items: Awaited<ReturnType<typeof listResources>>["items"] = [], total = 0, hasError = false;
  try { const result = await listResources(filters); items = result.items; total = result.total; } catch { hasError = true; }
  const categories = [{ value: "", label: t("allCategories") }, ...["job-board", "preparation", "guide", "networking"].map(value => ({ value, label: t(`categories.${value}`) }))];
  return <main className="shell-page student-list">
    <Card className="student-page-header">
      <div><h1>{t("title")}</h1><p className="mt-1">{t("subtitle")}</p></div>
      <nav className="student-tabs" aria-label={ui("discoveryNavigation")}><Link href="/resources" aria-current="page">{ui("resourcesBrowse")}</Link><Link href="/opportunities">{ui("communityBrowse")}</Link></nav>
      <form method="GET" action="/resources" className="student-search">
        <label className="relative"><span className="sr-only">{t("search")}</span><Search aria-hidden="true" className="absolute left-3 top-3 size-5 text-muted-foreground" /><Input type="text" name="q" placeholder={t("searchPlaceholder")} defaultValue={filters.q ?? ""} maxLength={100} className="pl-10" /></label>
        <select name="category" aria-label={t("allCategories")} defaultValue={filters.category ?? ""} className="h-11 rounded-input border border-input bg-background px-3 text-sm">{categories.map(category => <option key={category.value} value={category.value}>{category.label}</option>)}</select>
        <Button type="submit">{t("search")}</Button>
      </form>
    </Card>
    {hasError ? <p role="alert" className="student-status">{t("error")}</p> : items.length === 0 ? <p className="student-status">{t("empty")}</p> : <><p className="student-meta">{t("resultsCount", { count: total })}</p><div className="student-list">{items.map(resource => <ResourceCard key={resource.id} resource={resource} />)}</div></>}
    <footer className="border-t py-6 text-center text-xs text-muted-foreground">{t("disclaimer")}</footer>
  </main>;
}
export default function ResourcesPage(props: ResourcesPageProps) {
  return <Suspense fallback={<p role="status" aria-busy="true">…</p>}><ResourcesContent {...props} /></Suspense>;
}
