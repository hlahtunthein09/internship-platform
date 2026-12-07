import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
export function SuggestionShell({ children }: { children: React.ReactNode }) {
  return <><main className="shell-page remaining-screen"><Suspense fallback={<RemainingLoading />}>{children}</Suspense></main></>;
}
