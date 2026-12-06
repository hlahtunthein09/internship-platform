import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function Content() {
  const t = await getTranslations("auth");
  return (
    <div className="w-full">
      <div className="w-full">
        <div className="flex flex-col gap-6">
          <Card data-auth-card>
            <CardHeader>
              <CardTitle><h1 data-auth-title>{t("thanks")}</h1></CardTitle>
              <CardDescription>{t("checkEmail")}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t("confirmNotice")}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense>;
}
