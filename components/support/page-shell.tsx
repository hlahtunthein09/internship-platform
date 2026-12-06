import { Suspense } from "react";
export function SupportShell({ children }: { children: React.ReactNode }) {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main></>;
}
