"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BookOpen, BriefcaseBusiness, Building2, House, MessagesSquare } from "lucide-react";

const icons = { home: House, briefcase: BriefcaseBusiness, companies: Building2, support: MessagesSquare, book: BookOpen };
export function ApplicationShell({ children, controls, items, labels, context }: {
  children: React.ReactNode; controls: React.ReactNode; context?: React.ReactNode;
  items: { href: string; label: string; icon: string }[];
  labels: { navigation: string; skip: string };
}) {
  const pathname = usePathname();
  const home = pathname === "/";
  const activeHref = pathname.startsWith("/resources") ? "/opportunities" : items.filter(item => item.href === "/" ? home : pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  function links() {
    return items.map(item => {
      const Icon = icons[item.icon as keyof typeof icons];
      return <Link key={item.href} href={item.href} aria-current={activeHref === item.href ? "page" : undefined}><Icon size={21} aria-hidden="true" /><span>{item.label}</span></Link>;
    });
  }
  return <div className="application-shell social-shell" data-home={home}>
    <a href="#application-content" className="skip-link">{labels.skip}</a>
    <header className="shell-header"><div className="shell-header-inner">
      <Link href="/" className="shell-brand" aria-label="InternConnect"><span className="brand-mark"><Image src="/brand/internconnect-mark.svg" width={20} height={20} alt="" priority /></span><span>InternConnect</span></Link>
      <div className="shell-controls">{controls}</div>
    </div></header>
    <div className="shell-body">
      <aside className="shell-sidebar"><nav aria-label={labels.navigation} className="shell-navigation">{links()}</nav></aside>
      <div id="application-content" className="shell-content" tabIndex={-1}>{children}</div>
      {home && <aside className="social-context">{context}</aside>}
    </div>
    <nav className="social-bottom-nav" aria-label={labels.navigation}>{links()}</nav>
  </div>;
}
