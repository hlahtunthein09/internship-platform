import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { listCompanies } from "@/lib/features/companies/service.server";
import { companySearchSchema } from "@/lib/features/companies/schemas";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
    <>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="mt-2 mb-6 text-muted-foreground">{t("notice")}</p>
      <form action="/companies" method="GET" className="flex gap-3 mb-8">
        <label className="flex-1">
          <span className="sr-only">{t("search")}</span>
          <Input name="q" maxLength={100} placeholder={t("search")} defaultValue={parsed.success ? parsed.data.q ?? "" : ""} />
        </label>
        <Button type="submit">{t("search")}</Button>
      </form>
      {!parsed.success ? <p role="alert">{t("invalid")}</p>
        : !result ? <p role="alert">{t("unavailable")}</p>
        : result.items.length === 0 ? <p>{t("empty")}</p>
        : <>
          <p className="text-sm text-muted-foreground mb-4">{t("count", { count: result.total, shown: result.items.length })}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {result.items.map(company => (
              <Card key={company.id}>
                <CardHeader>
                  <h2 className="font-semibold"><Link className="underline underline-offset-4" href={`/companies/${company.id}`}>{company.name}</Link></h2>
                  <p className="text-sm text-muted-foreground">{company.industry} · {company.location}</p>
                </CardHeader>
                <CardContent><p className="text-sm leading-relaxed">{company.summary}</p></CardContent>
              </Card>
            ))}
          </div>
        </>}
    </>
  );
}
