import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SquarePen, BriefcaseBusiness, Building2, BookOpen, Flag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/features/contributions/service.server";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { AdminNavigation } from "@/components/remaining-screens/account-navigation";
import { Button } from "@/components/ui/button";

async function Content() {
  const ui = await getTranslations("ui04"), contribution = await getTranslations("contributions"), opportunities = await getTranslations("opportunities"), suggestions = await getTranslations("suggestions"), preparation = await getTranslations("preparation"), support = await getTranslations("support");
  const auth = await createClient();
  const { data, error } = await auth.auth.getUser();
  if (error || !data.user) redirect("/auth/login");
  // Only the verified user's explicit email is rendered; no claims or metadata payload.
  const email = data.user.email;
  let admin = false;
  try { await requireAdmin(); admin = true; } catch { /* Role discovery never grants access. */ }
  const links = [
    { href: "/my/experiences", label: contribution("myTitle"), Icon: SquarePen },
    { href: "/my/opportunities", label: opportunities("myTitle"), Icon: BriefcaseBusiness },
    { href: "/my/company-suggestions", label: suggestions("myTitle"), Icon: Building2 },
    { href: "/my/preparation-tips", label: preparation("myTips"), Icon: BookOpen },
    { href: "/my/reports", label: support("myReports"), Icon: Flag },
  ];
  return <div className="remaining-screen account-dashboard">
    <ScreenHeader title={ui("account")} description={ui("accountIntro")}>
      {email && <dl className="workflow-meta"><div><dt>{ui("email")}</dt><dd className="font-semibold text-foreground">{email}</dd></div></dl>}
      <p>{ui("accountNotice")}</p>
    </ScreenHeader>
    <ScreenPanel><h2>{ui("ownNavigation")}</h2><nav aria-label={ui("ownNavigation")} className="ux06-account-list">{links.map(({ href, label, Icon }) => <Link key={href} href={href}><Icon size={20} aria-hidden="true" />{label}</Link>)}</nav></ScreenPanel>
    <ScreenPanel><h2>{ui("contribute")}</h2><div className="workflow-actions"><Button asChild><Link href="/companies">{contribution("browse")}</Link></Button><Button asChild variant="outline"><Link href="/opportunities/submit">{opportunities("share")}</Link></Button><Button asChild variant="outline"><Link href="/companies/suggest">{suggestions("title")}</Link></Button></div></ScreenPanel>
    {admin && <ScreenPanel><h2>{ui("adminArea")}</h2><AdminNavigation /></ScreenPanel>}
  </div>;
}
export default function ProtectedPage() {
  return <Suspense fallback={<RemainingLoading />}><Content /></Suspense>;
}
