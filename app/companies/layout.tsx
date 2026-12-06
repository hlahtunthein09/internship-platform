import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

async function Footer() {
  const t = await getTranslations("companies");
  return <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">{t("footer")}</footer>;
}

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="shell-page flex-1 w-full">
        <Suspense fallback={<p role="status">…</p>}>
          {children}
        </Suspense>
      </main>
      <Suspense><Footer /></Suspense>
    </div>
  );
}
