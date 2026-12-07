import "@/components/remaining-screens/ux06.css";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
export default function PreparationLayout({ children }: { children: React.ReactNode }) {
  return <><main className="shell-page ux06-screen ux06-preparation"><Suspense fallback={<RemainingLoading />}>{children}</Suspense></main></>;
}
