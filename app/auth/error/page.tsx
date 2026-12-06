import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { confirmationErrorCode, confirmationErrorKey } from "@/lib/features/auth/confirmation";
import { redirect } from "next/navigation";
import { Suspense } from "react";

type Props = { searchParams: Promise<{ code?: string | string[]; error?: string | string[] }> };
async function Content({ searchParams }: Props) {
  const t = await getTranslations("auth");
  const { code, error } = await searchParams;
  const safeCode = confirmationErrorCode(code);
  // Remove raw legacy values from the URL as well as the UI; never forward them.
  if (error !== undefined || (code !== undefined && code !== safeCode)) redirect(`/auth/error?code=${safeCode}`);
  const messageKey = confirmationErrorKey(safeCode);
  return <Card data-auth-card>
    <CardHeader><CardTitle><h1 data-auth-title>{t("requestFailed")}</h1></CardTitle></CardHeader>
    <CardContent><p role="alert" className="text-sm text-muted-foreground">{t(messageKey)}</p></CardContent>
  </Card>;
}
export default function Page(props: Props) {
  return <Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense>;
}
