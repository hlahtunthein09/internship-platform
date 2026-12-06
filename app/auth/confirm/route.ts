import { createClient } from "@/lib/supabase/server";
import { confirmAuthentication } from "@/lib/features/auth/confirmation";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const destination = await confirmAuthentication(new URL(request.url).searchParams, async input => {
    const supabase = await createClient();
    return supabase.auth.verifyOtp(input);
  });
  redirect(destination);
}
