"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UI_LOCALES, resolveLocale, type UiLocale } from "@/lib/features/localization/contracts";
export function LocaleSwitcher({ locale, label }: { locale: UiLocale; label: string }) {
  const router = useRouter(), [pending, startTransition] = useTransition();
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return <label className="text-sm">{label} <select aria-label={label} value={locale} disabled={pending} className="border rounded p-1" onChange={event => {
    const selected = resolveLocale(event.target.value);
    document.cookie = `NEXT_LOCALE=${selected}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    startTransition(() => router.refresh());
  }}>{UI_LOCALES.map(code => <option key={code} value={code}>{{ en: "English", my: "မြန်မာ", th: "ไทย" }[code]}</option>)}</select></label>;
}
