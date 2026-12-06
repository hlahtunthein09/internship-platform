import { Suspense } from "react";
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <><main className="shell-page "><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main></>;
}
