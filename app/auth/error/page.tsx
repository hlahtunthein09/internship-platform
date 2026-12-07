import Link from "next/link";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { confirmationErrorCode, confirmationErrorKey } from "@/lib/features/auth/confirmation";
import { redirect } from "next/navigation";
import { Suspense } from "react";

type Props = { searchParams: Promise<{ code?: string | string[]; error?: string | string[] }> };
async function Content({ searchParams }: Props) {
  const t = await getTranslations("auth"), nav = await getTranslations("nav");
  const { code, error } = await searchParams;
  const safeCode = confirmationErrorCode(code);
  // Remove raw legacy values from the URL as well as the UI; never forward them.
  if (error !== undefined || (code !== undefined && code !== safeCode)) redirect(`/auth/error?code=${safeCode}`);
  const messageKey = confirmationErrorKey(safeCode);
  return <Card data-auth-card>
    <CardHeader><CardTitle><h1 data-auth-title>{t("requestFailed")}</h1></CardTitle></CardHeader>
    <CardContent><p role="alert" className="text-sm text-muted-foreground">{t(messageKey)}</p><nav className="workflow-actions mt-4" aria-label={nav("login")}><Link className="text-primary underline" href="/auth/login">{nav("login")}</Link><Link className="text-primary underline" href="/">{nav("home")}</Link></nav></CardContent>
  </Card>;
}
export default function Page(props: Props) {
  return <Suspense fallback={<RemainingLoading />}><Content {...props} /></Suspense>;
}
