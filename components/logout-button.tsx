"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function LogoutButton({ menuItem = false }: { menuItem?: boolean } = {}) {
  const t = useTranslations("auth");
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return menuItem ? <DropdownMenuItem onSelect={() => logout()}>{t("logout")}</DropdownMenuItem> : <Button onClick={logout}>{t("logout")}</Button>;
}
