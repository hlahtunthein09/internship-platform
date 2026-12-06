import { Suspense } from "react";
export default function PreparationLayout({ children }: { children: React.ReactNode }) {
  return <><main className="shell-page space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main></>;
}
