"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { authErrorKey } from "@/lib/features/localization/contracts";
import { authDestination, authHref } from "@/lib/features/auth/navigation";

export function LoginForm({
  className,
  next,
  onAuthenticated,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { next?: string; onAuthenticated?: (userId: string) => void }) {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (onAuthenticated) {
        if (!data.user?.id) throw new Error("Missing authenticated identity");
        onAuthenticated(data.user.id);
      }
      else router.push(authDestination(next));
      router.refresh();
    } catch (error: unknown) {
      setError(t(authErrorKey(error)));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card data-auth-card>
        <CardHeader>
          <CardTitle><h1 data-auth-title>{t("login")}</h1></CardTitle>
          <CardDescription>
            {t("loginDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="workflow-form" onSubmit={handleLogin}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">{t("password")}</Label>
                  <Link
                    href="/auth/forgot-password"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    {t("forgot")}
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t("loggingIn") : t("login")}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              {t("noAccount")}{" "}
              <Link
                href={authHref("/auth/sign-up", next)}
                className="underline underline-offset-4"
              >{t("signUp")}</Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
