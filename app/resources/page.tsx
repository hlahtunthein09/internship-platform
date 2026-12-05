import { listResources } from "@/lib/features/discovery/service.server";
import { resourceSearchSchema } from "@/lib/features/discovery/schemas";
import { ResourceCard } from "@/components/discovery/resource-card";
import { Navigation } from "@/components/navigation";
import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

interface ResourcesPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

async function ResourcesContent({ searchParams }: ResourcesPageProps) {
  const params = await searchParams;
  const t = await getTranslations("resources");

  const parsed = resourceSearchSchema.safeParse(params);
  const filters = parsed.success ? parsed.data : {};

  let items: Awaited<ReturnType<typeof listResources>>["items"] = [];
  let total = 0;
  let hasError = false;

  try {
    const result = await listResources(filters);
    items = result.items;
    total = result.total;
  } catch {
    hasError = true;
  }

  const categories = [
    { value: "", label: t("allCategories") },
    { value: "job-board", label: t("categories.job-board") },
    { value: "preparation", label: t("categories.preparation") },
    { value: "guide", label: t("categories.guide") },
    { value: "networking", label: t("categories.networking") },
  ];

  return (
    <>
      <Navigation />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
        </div>

        <form
          method="GET"
          action="/resources"
          className="flex flex-col sm:flex-row gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              name="q"
              placeholder={t("searchPlaceholder")}
              defaultValue={filters.q ?? ""}
              maxLength={100}
              className="pl-9"
            />
          </div>
          <select
            name="category"
            defaultValue={filters.category ?? ""}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <Button type="submit" variant="default">
            {t("search")}
          </Button>
        </form>

        {hasError ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t("error")}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t("empty")}</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {t("resultsCount", { count: total })}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </>
        )}
      </main>
      <footer className="border-t border-border py-6">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            Resources are curated for discovery purposes. Verify all information
            with official sources.
          </p>
        </div>
      </footer>
    </>
  );
}

function ResourcesFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <div className="h-8 w-64 bg-muted rounded animate-pulse" />
    </div>
  );
}

export default function ResourcesPage({ searchParams }: ResourcesPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<ResourcesFallback />}>
        <ResourcesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
