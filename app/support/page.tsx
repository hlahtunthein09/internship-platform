import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { listDiscussions } from "@/lib/features/support/service.server";
import { PostCard } from "@/components/support/post-card";
import { SupportShell } from "@/components/support/page-shell";
async function Content() {
  const t = await getTranslations("support"); let items;
  try { items = await listDiscussions(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <div className="remaining-screen"><ScreenHeader title={t("title")} description={t("notice")} icon={<MessagesSquare />}><div className="workflow-actions"><Button asChild><Link href="/support/ask">{t("ask")}</Link></Button><Button asChild variant="outline"><Link href="/my/reports">{t("myReports")}</Link></Button></div></ScreenHeader><ScreenPanel><p className="workflow-note">{t("translationUnavailable")}</p><p className="workflow-meta">{t("feedBound")}</p>{!items.length && <p className="workflow-empty">{t("empty")}</p>}</ScreenPanel><div className="workflow-list">{items.map(item => <PostCard key={item.id} item={item} />)}</div></div>;
}
export default function SupportPage() { return <SupportShell><Content /></SupportShell>; }
