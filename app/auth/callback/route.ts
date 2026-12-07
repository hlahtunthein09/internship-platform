import { createClient } from "@/lib/supabase/server";
import { validateAuthDestination } from "@/lib/features/auth/confirmation";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

// PKCE email confirmation from the existing SSR browser client. Token-hash OTP
// and recovery flows keep their separately hardened UI-05 confirmation route.
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  if (params.getAll("code").length !== 1 || params.getAll("next").length > 1 || !code || code.length > 2048 || /[\s\\\u0000-\u001f\u007f]/.test(code)) redirect("/auth/error?code=invalid_link");
  const next = validateAuthDestination(params.get("next") ?? "/");
  if (!next || next.startsWith("/auth/")) redirect("/auth/error?code=invalid_destination");
  let failed = false;
  try {
    const auth = await createClient();
    const { error } = await auth.auth.exchangeCodeForSession(code);
    failed = !!error;
  } catch { failed = true; }
  if (failed) redirect("/auth/error?code=confirmation_failed");
  redirect(next);
}
