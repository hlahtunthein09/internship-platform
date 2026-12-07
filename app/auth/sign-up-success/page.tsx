import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import Link from "next/link";
import { authDestination, authHref } from "@/lib/features/auth/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function Content({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const t = await getTranslations("auth");
  const community = await getTranslations("communityHome");
  const next = authDestination((await searchParams).next);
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
              <p className="mt-4"><Link className="text-primary underline" href={authHref("/auth/login", next)}>{community("loginContinue")}</Link></p>
              <p className="mt-4"><Link className="text-primary underline" href={next}>{community("continueReading")}</Link></p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <Suspense fallback={<RemainingLoading />}><Content {...props} /></Suspense>;
}
