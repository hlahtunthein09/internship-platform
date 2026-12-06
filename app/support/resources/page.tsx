import { LifeBuoy, ExternalLink } from "lucide-react";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { listSupportResources } from "@/lib/features/support-resources/service.server";
import { supportResourceSearch } from "@/lib/features/support-resources/contracts";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
async function Content({ searchParams }: Props) {
  const t = await getTranslations("supportResources"), params = await searchParams, parsed = supportResourceSearch.safeParse(params);
  let result: Awaited<ReturnType<typeof listSupportResources>> | null = null;
  if (parsed.success) { try { result = await listSupportResources(parsed.data); } catch { /* Safe localized error below. */ } }
  return <div className="remaining-screen"><ScreenHeader title={t("title")} description={t("notice")} icon={<LifeBuoy />} /><ScreenPanel><p className="workflow-note">{t("unknowns")}</p>
    <form action="/support/resources" method="GET" className="workflow-form md:grid-cols-[minmax(0,1fr)_minmax(160px,.6fr)_auto] md:items-end"><label>{t("search")} <Input name="q" maxLength={100} defaultValue={parsed.success ? parsed.data.q ?? "" : ""} /></label>
      <label>{t("type")} <select name="kind" defaultValue={parsed.success ? parsed.data.kind ?? "all" : "all"} className="block w-full">{["all", "guideline", "contact", "external"].map(kind => <option key={kind} value={kind}>{t(`kinds.${kind}`)}</option>)}</select></label><Button>{t("search")}</Button></form></ScreenPanel>
    {!parsed.success ? <p role="alert">{t("invalid")}</p> : !result ? <p role="alert">{t("unavailable")}</p> : <><div className="workflow-meta"><p>{t("count", { count: result.total })}</p><p>{t("bounded")}</p></div>{!result.items.length && <ScreenPanel><p className="workflow-empty">{t("empty")}</p></ScreenPanel>}
      {result.items.map(item => <ScreenPanel key={item.id}><Badge className="justify-self-start" variant="secondary">{t(`kinds.${item.kind}`)}</Badge><h2>{item.title}</h2><p className="whitespace-pre-wrap">{item.description}</p><p className="workflow-meta">{t("checked")}: {item.checkedDate ?? t("unknown")}</p><p className="text-sm text-muted-foreground">{t("original")}</p><a className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{t("source")}<ExternalLink size={16} aria-hidden="true" /></a></ScreenPanel>)}</>}
  </div>;
}
export default function SupportResourcesPage(props: Props) {
  return <><main className="shell-page space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense></main></>;
}
