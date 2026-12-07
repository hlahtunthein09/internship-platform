"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { LoginForm } from "@/components/login-form";
import type { useDraftSession } from "@/components/community/use-draft-session";
import { authHref } from "@/lib/features/auth/navigation";

export function SupportAuthPrompt({ destination }: { destination: string }) {
  const t = useTranslations("supportUX");
  return <div className="supportux-auth"><p>{t("signInNotice")}</p><Link href={authHref("/auth/login", destination)}>{t("signIn")}</Link><Link href={authHref("/auth/sign-up", destination)}>{t("signUp")}</Link></div>;
}
export function SupportSessionStatus({ session, destination }: { session: ReturnType<typeof useDraftSession>; destination: string }) {
  const t = useTranslations("communityHome"), ux = useTranslations("supportUX");
  return <>
    {session.phase === "expired" && <div className="supportux-auth" role="region" aria-label={ux("signIn")}><p role="status">{t("sessionExpired")}</p><LoginForm next={destination} onAuthenticated={session.restored} /></div>}
    {session.accountChanged && <p className="supportux-notice" role="status">{t("accountChanged")}</p>}
    {session.phase === "checking" && <p className="post-meta" role="status">{t("checkingSession")}</p>}
    {session.phase === "unavailable" && <p className="supportux-notice" role="alert">{t("sessionUnavailable")} <button type="button" onClick={() => void session.retry()}>{t("retrySession")}</button></p>}
  </>;
}
