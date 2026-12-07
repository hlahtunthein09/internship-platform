import { Suspense } from "react";
import { SupportLoading } from "./support-loading";
import "./support-ux.css";
export function SupportShell({ children }: { children: React.ReactNode }) {
  return <main className="shell-page supportux-page"><Suspense fallback={<SupportLoading />}>{children}</Suspense></main>;
}
