import Image from "next/image";
import Link from "next/link";
import { MapPin, Search, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { companySearchSchema } from "@/lib/features/companies/schemas";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import "@/components/student-screens/company-screens.css";

export default async function CompaniesPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const t = await getTranslations("companies");
  const parsed = companySearchSchema.safeParse(await searchParams);
  let result: Awaited<ReturnType<typeof listCompanies>> | null = null;
  if (parsed.success) {
    try { result = await listCompanies(parsed.data); } catch { /* Safe failure state below. */ }
  }

  return (
    <div className="company-screen">
      <Card className="student-page-header company-page-header">
        <span className="student-icon-tile" aria-hidden="true"><Image src="/design/ui03/company-building.svg" width={28} height={28} alt="" /></span>
        <div><h1>{t("title")}</h1><p>{t("notice")}</p></div>
      </Card>
      <Card className="company-search-panel">
        <form action="/companies" method="GET" className="company-search-form">
          <label className="company-search-field">
            <span className="sr-only">{t("search")}</span>
            <Search size={18} aria-hidden="true" />
            <Input name="q" maxLength={100} placeholder={t("search")} defaultValue={parsed.success ? parsed.data.q ?? "" : ""} />
          </label>
          <Button type="submit">{t("search")}</Button>
        </form>
      </Card>
      {!parsed.success ? <Card className="student-section" role="alert">{t("invalid")}</Card>
        : !result ? <Card className="student-section" role="alert">{t("unavailable")}</Card>
        : result.items.length === 0 ? <Card className="student-section">{t("empty")}</Card>
        : <>
          <p className="company-result-count">{t("count", { count: result.total, shown: result.items.length })}</p>
          <div className="company-directory-grid">
            {result.items.map(company => (
              <Card key={company.id} className="company-directory-card">
                <CardHeader>
                  <div className="company-card-identity"><span className="company-small-icon" aria-hidden="true"><Image src="/design/ui03/company-building.svg" width={28} height={28} alt="" /></span>
                    <div><h2><Link href={`/companies/${company.id}`}>{company.name}<ArrowUpRight size={17} aria-hidden="true" /></Link></h2><p>{company.industry}</p></div>
                  </div>
                  <p className="company-location"><MapPin size={14} aria-hidden="true" />{company.location}</p>
                </CardHeader>
                <CardContent><p className="company-summary">{company.summary}</p></CardContent>
              </Card>
            ))}
          </div>
        </>}
    </div>
  );
}
