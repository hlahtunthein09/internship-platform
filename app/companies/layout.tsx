import { Suspense } from "react";
import { Navigation } from "@/components/navigation";

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-14 border-b" aria-label="Loading navigation" />}>
        <Navigation />
      </Suspense>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <Suspense fallback={<p role="status">Loading company information…</p>}>
          {children}
        </Suspense>
      </main>
      <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">
        Controlled demo with fictional companies and synthetic experiences. Verify internship eligibility and academic requirements with official sources.
      </footer>
    </div>
  );
}
