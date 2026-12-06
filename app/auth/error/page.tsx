import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense } from "react";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const t = await getTranslations("auth");
  const params = await searchParams;

  return (
    <>
      {params?.error ? (
        <p className="text-sm text-muted-foreground">
          {t("errorCode", { code: params.error })}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("requestFailed")}
        </p>
      )}
    </>
  );
}

async function Content({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const t = await getTranslations("auth");
  return (
    <div className="w-full">
      <div className="w-full">
        <div className="flex flex-col gap-6">
          <Card data-auth-card>
            <CardHeader>
              <CardTitle><h1 data-auth-title>{t("requestFailed")}</h1></CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense>
                <ErrorContent searchParams={searchParams} />
              </Suspense>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ error: string }> }) {
  return <Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense>;
}
