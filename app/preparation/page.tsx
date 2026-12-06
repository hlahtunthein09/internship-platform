import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { preparationResources, listPreparationTips } from "@/lib/features/preparation/service.server";
import { ReadinessChecklist } from "@/components/preparation/readiness-checklist";
import { TipCard } from "@/components/preparation/tip-card";
async function Resources() {
  const t = await getTranslations("preparation"); let items;
  try { items = await preparationResources(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <section className="space-y-3"><h2 className="text-xl font-semibold">{t("resources")}</h2><p>{t("sourceNotice")}</p><p>{t("boundedResources")}</p>
    {!items.length && <p>{t("emptyResources")}</p>}{items.map(item => <article key={item.id} className="border rounded p-4 space-y-2"><h3 className="font-semibold">{item.title}</h3><p>{item.description}</p><p>{t("checked")}: {item.checkedDate ?? t("unknown")}</p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{t("source")}</a></article>)}
  </section>;
}
async function Tips() {
  const t = await getTranslations("preparation"); let items;
  try { items = await listPreparationTips(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <section className="space-y-3"><h2 className="text-xl font-semibold">{t("tips")}</h2><p>{t("peerNotice")}</p><p>{t("boundedTips")}</p>
    <div className="flex flex-wrap gap-4"><Link href="/preparation/contribute" className="underline">{t("share")}</Link><Link href="/my/preparation-tips" className="underline">{t("myTips")}</Link></div>
    {!items.length && <p>{t("emptyTips")}</p>}{items.map(item => <TipCard key={item.id} item={item} />)}
  </section>;
}
async function Content() {
  const t = await getTranslations("preparation");
  return <><h1 className="text-2xl font-bold">{t("title")}</h1><p>{t("notice")}</p><ReadinessChecklist labels={{ title: t("checklistTitle"), notice: t("localNotice"), guidance: t("selfCheckNotice"), progress: t.raw("progress"), reset: t("reset"), storage: t.raw("storage"), items: t.raw("checklist") }} />
    <Suspense fallback={<p aria-busy="true">…</p>}><Resources /></Suspense><Suspense fallback={<p aria-busy="true">…</p>}><Tips /></Suspense></>;
}
export default function PreparationPage() {
  return <Suspense fallback={<p aria-busy="true">…</p>}><Content /></Suspense>;
}
