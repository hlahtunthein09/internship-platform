import { Suspense } from "react";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="shell-page auth-screen"><Suspense fallback={<p aria-busy="true">…</p>}>{children}</Suspense></main>;
}
