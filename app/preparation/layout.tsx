import { Suspense } from "react";
import { Navigation } from "@/components/navigation";
export default function PreparationLayout({ children }: { children: React.ReactNode }) {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main></>;
}
