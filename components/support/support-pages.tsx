import Link from "next/link";
import { ArrowLeft, SquarePen } from "lucide-react";
import { z } from "zod";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { listDiscussions, discussionDetail } from "@/lib/features/support/service.server";
import { requireActor, ContributionError } from "@/lib/features/contributions/service.server";
import { authHref } from "@/lib/features/auth/navigation";
import { Button } from "@/components/ui/button";
import { GenericAvatar } from "@/components/community/post-parts";
import { SupportEditor } from "./support-editor";
import { SupportPost } from "./support-post";
import { SupportAction } from "./support-action";

async function signedIn() { try { await requireActor(); return true; } catch { return false; } }
export async function SupportNav({ resources = false }: { resources?: boolean }) {
  const t = await getTranslations("supportUX");
  return <nav className="supportux-nav" aria-label={t("navigation")}><Link href="/support" aria-current={!resources ? "page" : undefined}>{t("discussions")}</Link><Link href="/support/resources" aria-current={resources ? "page" : undefined}>{t("resources")}</Link></nav>;
}
export async function SupportAbout() {
  const t = await getTranslations("support"), ux = await getTranslations("supportUX"), community = await getTranslations("communityHome");
  return <details className="supportux-about"><summary>{ux("about")}</summary><p>{t("notice")}</p><p>{t("contributionNotice")}</p><p>{community("demoNotice")}</p><p>{t("translationUnavailable")}</p></details>;
}
export async function SupportFeed() {
  const t = await getTranslations("support"), ux = await getTranslations("supportUX"), member = await signedIn();
  let items: Awaited<ReturnType<typeof listDiscussions>> | undefined;
  try { items = await listDiscussions(); } catch { /* Preserve unavailable versus empty. */ }
  return <><header className="supportux-header"><div><h1>{ux("title")}</h1><Button asChild><Link href="/support/ask"><SquarePen size={18} aria-hidden="true" />{t("ask")}</Link></Button></div><SupportNav /></header>
    <div className="supportux-entry"><GenericAvatar /><Link href="/support/ask">{ux("composerPrompt")}</Link></div>
    {!items ? <div className="supportux-state" role="alert"><p>{t("errors.UNAVAILABLE")}</p><form action="/support" method="GET"><button type="submit" className="supportux-retry">{ux("retry")}</button></form></div> : !items.length ? <div className="supportux-state"><p>{t("empty")}</p><Link href="/support/ask">{t("ask")}</Link></div> : <>
      <p className="supportux-meta">{ux("discussionCount", { count: items.length })}</p><section className="supportux-feed" aria-label={ux("discussions")}>{items.map(item => <SupportPost key={item.id} item={item} signedIn={member} />)}</section>
    </>}<SupportAbout /></>;
}
export async function SupportThread({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const t = await getTranslations("support"), ux = await getTranslations("supportUX"), member = await signedIn();
  let detail: Awaited<ReturnType<typeof discussionDetail>>;
  const back = <Link href="/support" className="supportux-back"><ArrowLeft size={16} aria-hidden="true" />{ux("back")}</Link>;
  try { detail = await discussionDetail(id); } catch (error) {
    if (error instanceof ContributionError && ["NOT_FOUND", "INVALID_INPUT"].includes(error.code)) notFound();
    return <>{back}<div className="supportux-state" role="alert"><p>{t("errors.UNAVAILABLE")}</p><a href={`/support/${id}`}>{ux("retry")}</a></div></>;
  }
  return <>{back}<SupportNav /><SupportPost item={detail.discussion} original signedIn={member} />
    <section className="supportux-replies" aria-labelledby="replies-heading"><h2 id="replies-heading">{t("replies")}</h2>
      {!detail.replies.length ? <p className="supportux-meta">{t("emptyReplies")}</p> : <><p className="supportux-meta">{ux("replyCount", { count: detail.replies.length })}</p>{detail.replies.map(item => <SupportPost key={item.id} item={item} discussionId={id} reply signedIn={member} />)}</>}
    </section>
    <SupportAction id="reply"><section className="supportux-editor"><h2 tabIndex={-1} data-action-heading>{t("reply")}</h2><SupportEditor key={id} signedIn={member} discussionId={id} destination={`/support/${id}#reply`} /></section></SupportAction>
    <SupportAbout />
  </>;
}
export async function SupportAsk() {
  const t = await getTranslations("support"), ux = await getTranslations("supportUX");
  try { await requireActor(); } catch (error) {
    if (error instanceof ContributionError && error.code === "UNAUTHENTICATED") redirect(authHref("/auth/login", "/support/ask"));
    return <p className="supportux-state" role="alert">{t("errors.UNAVAILABLE")}</p>;
  }
  return <><Link href="/support" className="supportux-back"><ArrowLeft size={16} aria-hidden="true" />{ux("back")}</Link><header><h1>{t("ask")}</h1></header><section className="supportux-editor"><SupportEditor signedIn destination="/support/ask" /></section><SupportAbout /></>;
}
