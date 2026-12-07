import Link from "next/link";
import { Search, SquarePen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ResourceSearchParams } from "@/lib/features/discovery/schemas";

export async function DiscoveryHeader({ section, filters }: { section: "opportunities" | "resources"; filters: ResourceSearchParams }) {
  const t = await getTranslations("discoveryUX");
  return <header className="discovery-header">
    <div className="discovery-title-row"><h1>{t(section === "opportunities" ? "internships" : "resources")}</h1>
      {section === "opportunities" && <Button asChild variant="outline"><Link href="/opportunities/submit"><SquarePen aria-hidden="true" />{t("share")}</Link></Button>}
    </div>
    <nav className="discovery-tabs" aria-label={t("navigation")}>
      <Link href="/opportunities" aria-current={section === "opportunities" ? "page" : undefined}>{t("opportunities")}</Link>
      <Link href="/resources" aria-current={section === "resources" ? "page" : undefined}>{t("resources")}</Link>
    </nav>
    <form method="GET" action={`/${section}`} className="discovery-search" key={`${section}:${filters.q ?? ""}:${filters.category ?? ""}`}>
      <label><span className="sr-only">{t(section === "opportunities" ? "searchOpportunities" : "searchResources")}</span>
        <Search size={18} aria-hidden="true" /><Input name="q" type="search" maxLength={100} defaultValue={filters.q ?? ""} placeholder={t(section === "opportunities" ? "searchOpportunities" : "searchResources")} />
      </label>
      {section === "resources" && filters.category && <input type="hidden" name="category" value={filters.category} />}
      <Button type="submit">{t("search")}</Button>
    </form>
  </header>;
}
