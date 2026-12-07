import { PenLine } from "lucide-react";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { PostForm } from "@/components/support/post-form";
import { SupportShell } from "@/components/support/page-shell";
import { authHref } from "@/lib/features/auth/navigation";
async function Content() {
  const t = await getTranslations("support");
  try { await requireActor(); } catch (error) { if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", "/support/ask")); return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <div className="remaining-screen"><ScreenHeader title={t("ask")} icon={<PenLine />} /><ScreenPanel><PostForm /></ScreenPanel></div>;
}
export default function AskPage() { return <SupportShell><Content /></SupportShell>; }
