"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { UserRound, BookOpen, BookOpenCheck, BriefcaseBusiness, Building2, CircleHelp, ContactRound, House, PanelLeftClose, PanelLeftOpen, Search, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";

const icons = { account: UserRound, home: House, search: Search, briefcase: BriefcaseBusiness, companies: Building2, experiences: BookOpenCheck, book: BookOpen, support: CircleHelp, contacts: ContactRound, suggest: SquarePen };
const mobileQuery = "(max-width: 767px)";
function subscribe(onChange: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function isMobile() { return window.matchMedia(mobileQuery).matches; }

export function ApplicationShell({ children, controls, items, labels }: {
  children: React.ReactNode;
  controls: React.ReactNode;
  items: { href: string; label: string; icon: string }[];
  labels: { toggle: string; navigation: string; skip: string; share: string; shareHint: string };
}) {
  const pathname = usePathname();
  const landing = pathname === "/";
  const mobile = useSyncExternalStore(subscribe, isMobile, () => false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const expanded = mobile ? mobileOpen : !collapsed;
  const activeHref = items.filter(item => item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className={landing ? "application-shell application-shell-landing" : "application-shell"} data-collapsed={collapsed} data-mobile-open={mobileOpen} onKeyDown={event => {
      if (event.key === "Escape" && mobileOpen) { setMobileOpen(false); toggle.current?.focus(); }
    }}>
      <a href="#application-content" className="skip-link">{labels.skip}</a>
      <header className="shell-header">
        <div className="shell-header-inner">
          {!landing && <Button ref={toggle} type="button" variant="ghost" size="icon" aria-label={labels.toggle} aria-expanded={expanded} aria-controls="application-sidebar" onClick={() => mobile ? setMobileOpen(value => !value) : setCollapsed(value => !value)}>
            {expanded ? <PanelLeftClose aria-hidden="true" /> : <PanelLeftOpen aria-hidden="true" />}
          </Button>}
          <Link href="/" className="shell-brand" aria-label="InternConnect">
            <span className="brand-mark"><Image src="/brand/internconnect-mark.svg" width={20} height={20} alt="" priority /></span>
            <span>InternConnect</span>
          </Link>
          <div className="shell-controls">{controls}</div>
        </div>
      </header>
      <div className="shell-body">
        {!landing && <aside id="application-sidebar" className="shell-sidebar">
          <nav aria-label={labels.navigation} className="shell-navigation">
            {items.map(item => {
              const Icon = icons[item.icon as keyof typeof icons];
              return <Link key={item.href} href={item.href} aria-current={activeHref === item.href ? "page" : undefined} onClick={() => setMobileOpen(false)}><Icon size={20} aria-hidden="true" /><span>{item.label}</span></Link>;
            })}
          </nav>
          <div className="shell-share">
            <p>{labels.shareHint}</p>
            <Button asChild size="sm"><Link href="/companies" onClick={() => setMobileOpen(false)}><SquarePen aria-hidden="true" />{labels.share}</Link></Button>
          </div>
        </aside>}
        <div id="application-content" className="shell-content" tabIndex={-1}>{children}</div>
      </div>
    </div>
  );
}
