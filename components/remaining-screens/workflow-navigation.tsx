"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function WorkflowNavigation({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return <nav className="workflow-nav" aria-label={label}>{items.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</nav>;
}
