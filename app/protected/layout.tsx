import { Suspense } from "react";
import { Navigation } from "@/components/navigation";
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <><Suspense><Navigation /></Suspense><main className="max-w-5xl mx-auto p-5"><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main></>;
}
