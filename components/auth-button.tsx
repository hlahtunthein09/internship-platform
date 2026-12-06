import Link from "next/link";
import { requireAdmin } from "@/lib/features/contributions/service.server";
import { getTranslations } from "next-intl/server";
import { Button } from "./ui/button";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

async function AdminEntry() {
  try { await requireAdmin(); } catch { return null; }
  const t = await getTranslations("ui04");
  return <Link href="/admin/experiences" className="text-xs text-primary underline">{t("adminArea")}</Link>;
}

export async function AuthButton() {
  const t = await getTranslations("auth");
  const ui = await getTranslations("ui04");
  const supabase = await createClient();

  // You can also use getUser() which will be slower.
  const { data } = await supabase.auth.getClaims();

  const user = data?.claims;

  return user ? (
    <div className="flex items-center gap-4">
      {t("signedInAs", { email: user.email as string })}
      <Link href="/protected" className="text-xs text-primary underline">{ui("account")}</Link>
      <AdminEntry />
      <LogoutButton />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant={"outline"}>
        <Link href="/auth/login">{t("login")}</Link>
      </Button>
      <Button asChild size="sm" variant={"default"}>
        <Link href="/auth/sign-up">{t("signUp")}</Link>
      </Button>
    </div>
  );
}
