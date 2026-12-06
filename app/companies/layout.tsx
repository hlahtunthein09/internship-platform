import { Suspense } from "react";
import { Navigation } from "@/components/navigation";
import { getTranslations } from "next-intl/server";

async function Footer() {
  const t = await getTranslations("companies");
  return <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">{t("footer")}</footer>;
}

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 border-b" aria-busy="true" />}>
        <Navigation />
      </Suspense>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <Suspense fallback={<p role="status">…</p>}>
          {children}
        </Suspense>
      </main>
      <Suspense><Footer /></Suspense>
    </div>
  );
}
