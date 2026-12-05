import Link from "next/link";
import { listCompanies } from "@/lib/features/companies/service.server";
import { companySearchSchema } from "@/lib/features/companies/schemas";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function CompaniesPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const parsed = companySearchSchema.safeParse(await searchParams);
  let result: Awaited<ReturnType<typeof listCompanies>> | null = null;
  if (parsed.success) {
    try { result = await listCompanies(parsed.data); } catch { /* Safe failure state below. */ }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Company knowledge base</h1>
      <p className="mt-2 mb-6 text-muted-foreground">Explore company context and original student-reported experiences. Past experiences do not guarantee current eligibility.</p>
      <form action="/companies" method="GET" className="flex gap-3 mb-8">
        <label className="flex-1">
          <span className="sr-only">Search companies</span>
          <Input name="q" maxLength={100} placeholder="Search companies…" defaultValue={parsed.success ? parsed.data.q ?? "" : ""} />
        </label>
        <Button type="submit">Search</Button>
      </form>
      {!parsed.success ? <p role="alert">Enter a single search of 100 characters or fewer.</p>
        : !result ? <p role="alert">Company information is temporarily unavailable. Please return later.</p>
        : result.items.length === 0 ? <p>No companies found. Try a different search.</p>
        : <>
          <p className="text-sm text-muted-foreground mb-4">{result.total} companies found; showing {result.items.length}.</p>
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
