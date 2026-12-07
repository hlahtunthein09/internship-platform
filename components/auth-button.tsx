import { requireAdmin } from "@/lib/features/contributions/service.server";
import { createClient } from "@/lib/supabase/server";
import { AccountMenu } from "@/components/community/account-menu";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  let admin = false;
  if (signedIn) {
    try { await requireAdmin(); admin = true; } catch { /* Discovering a role never grants access. */ }
  }
  return <AccountMenu signedIn={signedIn} admin={admin} />;
}
