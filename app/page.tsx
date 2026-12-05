import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Building2, Languages, ArrowRight } from "lucide-react";
import { Suspense } from "react";

async function HomeContent() {
  const t = await getTranslations("home");

  const features = [
    {
      icon: Search,
      title: "Discover Resources",
      description:
        "Browse curated internship listings and preparation guides from trusted sources.",
    },
    {
      icon: Building2,
      title: "Company Insights",
      description:
        "Read real senior experiences and company profiles before you apply.",
    },
    {
      icon: Languages,
      title: "Multilingual",
      description:
        "Access content in English, Burmese, and Thai with on-demand translation.",
    },
  ];

  return (
    <>
      <Navigation />
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            {t("title")}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg">
              <Link href="/resources">
                {t("browseResources")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardContent className="pt-6">
                  <feature.icon className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-6">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            Controlled demo with synthetic data. Not an official university service.
          </p>
        </div>
      </footer>
    </>
  );
}

function HomeFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <div className="h-10 w-64 bg-muted rounded animate-pulse" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<HomeFallback />}>
        <HomeContent />
      </Suspense>
    </div>
  );
}
