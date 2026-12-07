import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import { RemainingLoading } from "@/components/remaining-screens/ux06-loading";
import { BookOpen } from "lucide-react";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { preparationResources, listPreparationTips } from "@/lib/features/preparation/service.server";
import { ReadinessChecklist } from "@/components/preparation/readiness-checklist";
import { TipCard } from "@/components/preparation/tip-card";
async function Resources() {
  const t = await getTranslations("preparation"); let items;
  try { items = await preparationResources(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <ScreenPanel className="ux06-resources"><h2 className="workflow-card-title">{t("resources")}</h2><p>{t("sourceNotice")}</p><p>{t("boundedResources")}</p>
    {!items.length && <p>{t("emptyResources")}</p>}{items.map(item => <PublicTranslation key={item.id} contentType="resource" contentId={item.id} fields={{ title: item.title, description: item.description }}><div className="workflow-divider grid gap-3"><h3 className="font-semibold text-base"><TranslatedText field="title" original={item.title} /></h3><p><TranslatedText field="description" original={item.description} /></p><TranslationControls /><p>{t("checked")}: {item.checkedDate ?? t("unknown")}</p><a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline-offset-4 hover:underline">{t("source")}</a></div></PublicTranslation>)}
  </ScreenPanel>;
}
async function Tips() {
  const t = await getTranslations("preparation"); let items;
  try { items = await listPreparationTips(); } catch { return <p role="alert">{t("errors.UNAVAILABLE")}</p>; }
  return <section className="ux06-tips" aria-labelledby="preparation-tips-title"><div className="ux06-section-heading"><h2 id="preparation-tips-title" className="workflow-card-title">{t("tips")}</h2><p>{t("peerNotice")}</p><p>{t("boundedTips")}</p></div>
    <div className="workflow-actions"><Button asChild><Link href="/preparation/contribute">{t("share")}</Link></Button><Button asChild variant="outline"><Link href="/my/preparation-tips">{t("myTips")}</Link></Button></div>
    {!items.length && <p>{t("emptyTips")}</p>}{items.map(item => <TipCard key={item.id} item={item} />)}
  </section>;
}
async function Content() {
  const t = await getTranslations("preparation");
  return <div className="remaining-screen"><ScreenHeader title={t("title")} description={t("notice")} icon={<BookOpen />} /><ReadinessChecklist labels={{ title: t("checklistTitle"), notice: t("localNotice"), guidance: t("selfCheckNotice"), progress: t.raw("progress"), reset: t("reset"), storage: t.raw("storage"), items: t.raw("checklist") }} />
    <Suspense fallback={<RemainingLoading />}><Resources /></Suspense><Suspense fallback={<RemainingLoading />}><Tips /></Suspense></div>;
}
export default function PreparationPage() {
  return <Suspense fallback={<RemainingLoading />}><Content /></Suspense>;
}
