import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Navigation } from "@/components/navigation";
import { listSupportResources } from "@/lib/features/support-resources/service.server";
import { supportResourceSearch } from "@/lib/features/support-resources/contracts";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
async function Content({ searchParams }: Props) {
  const t = await getTranslations("supportResources"), params = await searchParams, parsed = supportResourceSearch.safeParse(params);
  let result: Awaited<ReturnType<typeof listSupportResources>> | null = null;
  if (parsed.success) { try { result = await listSupportResources(parsed.data); } catch { /* Safe localized error below. */ } }
  return <><h1 className="text-2xl font-bold">{t("title")}</h1><p>{t("notice")}</p><p>{t("unknowns")}</p>
    <form action="/support/resources" method="GET" className="flex flex-wrap gap-3"><label>{t("search")} <input name="q" maxLength={100} defaultValue={parsed.success ? parsed.data.q ?? "" : ""} className="border rounded p-2" /></label>
      <label>{t("type")} <select name="kind" defaultValue={parsed.success ? parsed.data.kind ?? "all" : "all"} className="border rounded p-2">{["all", "guideline", "contact", "external"].map(kind => <option key={kind} value={kind}>{t(`kinds.${kind}`)}</option>)}</select></label><button className="border rounded p-2">{t("search")}</button></form>
    {!parsed.success ? <p role="alert">{t("invalid")}</p> : !result ? <p role="alert">{t("unavailable")}</p> : <><p>{t("count", { count: result.total })}</p><p>{t("bounded")}</p>{!result.items.length && <p>{t("empty")}</p>}
      {result.items.map(item => <article key={item.id} className="border rounded p-4 space-y-2"><p>{t(`kinds.${item.kind}`)}</p><h2 className="text-xl font-semibold">{item.title}</h2><p className="whitespace-pre-wrap">{item.description}</p><p>{t("checked")}: {item.checkedDate ?? t("unknown")}</p><p className="text-sm">{t("original")}</p><a className="underline" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{t("source")}</a></article>)}</>}
  </>;
}
export default function SupportResourcesPage(props: Props) {
  return <><Suspense><Navigation /></Suspense><main className="max-w-3xl mx-auto px-4 py-8 space-y-5"><Suspense fallback={<p aria-busy="true">…</p>}><Content {...props} /></Suspense></main></>;
}
