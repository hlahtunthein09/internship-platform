"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { UserRound, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";
import { authHref } from "@/lib/features/auth/navigation";

export function AccountMenu({ signedIn, admin }: { signedIn: boolean; admin: boolean }) {
  const t = useTranslations("communityHome"), ui = useTranslations("ui04"), nav = useTranslations("nav"), auth = useTranslations("auth");
  const pathname = usePathname(), params = useSearchParams();
  const current = `${pathname}${params.size ? `?${params}` : ""}`;
  if (!signedIn) return <Button asChild variant="outline" size="sm"><Link href={authHref("/auth/login", current)}>{auth("login")}</Link></Button>;
  const links = [
    ["/protected", ui("account")], ["/my/experiences", nav("myExperiences")],
    ["/my/opportunities", t("myOpportunities")], ["/my/company-suggestions", t("mySuggestions")],
    ["/my/preparation-tips", t("myTips")], ["/my/reports", t("myReports")],
  ];
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="sm"><UserRound aria-hidden="true" /><span>{ui("account")}</span><ChevronDown aria-hidden="true" /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="social-account-menu">
      {links.map(([href, label]) => <DropdownMenuItem key={href} asChild><Link href={href}>{label}</Link></DropdownMenuItem>)}
      {admin && <><DropdownMenuSeparator /><DropdownMenuItem asChild><Link href="/admin/experiences">{ui("adminArea")}</Link></DropdownMenuItem></>}
      <DropdownMenuSeparator /><LogoutButton menuItem />
    </DropdownMenuContent>
  </DropdownMenu>;
}
