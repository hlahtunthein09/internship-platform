import "@/components/remaining-screens/ux06.css";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="shell-page auth-screen ux06-screen"><Suspense fallback={<RemainingLoading />}>{children}</Suspense></main>;
}
