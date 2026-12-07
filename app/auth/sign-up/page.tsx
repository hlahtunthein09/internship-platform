import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/sign-up-form";
import { createClient } from "@/lib/supabase/server";
import { authDestination } from "@/lib/features/auth/navigation";
async function Content({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = authDestination((await searchParams).next);
  const auth = await createClient();
  const { data } = await auth.auth.getClaims();
  if (data?.claims) redirect(next);
  return <SignUpForm next={next} />;
}
export default function Page(props: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <Suspense fallback={<RemainingLoading />}><Content {...props} /></Suspense>;
}
