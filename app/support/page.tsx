import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { listDiscussions } from "@/lib/features/support/service.server";
import { PostCard } from "@/components/support/post-card";
import { SupportShell } from "@/components/support/page-shell";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await listDiscussions(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <><h1 className="text-2xl font-bold">{t("title")}</h1><p>{t("notice")}</p><p>{t("translationUnavailable")}</p>
    <div className="flex gap-4"><Link href="/support/ask" className="underline">{t("ask")}</Link><Link href="/my/reports" className="underline">{t("myReports")}</Link></div>
    <p>{t("feedBound")}</p>{!items.length && <p>{t("empty")}</p>}{items.map(item => <PostCard key={item.id} item={item} />)}</>;
}
export default function SupportPage() { return <SupportShell><Content /></SupportShell>; }
