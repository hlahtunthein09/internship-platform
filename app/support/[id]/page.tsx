import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { discussionDetail } from "@/lib/features/support/service.server";
import { ContributionError } from "@/lib/features/contributions/service.server";
import { PostCard } from "@/components/support/post-card";
import { PostForm } from "@/components/support/post-form";
import { SupportShell } from "@/components/support/page-shell";
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTranslations("support"); let detail;
  try { detail = await discussionDetail((await params).id); } catch (error) {
    if (error instanceof ContributionError && ["NOT_FOUND", "INVALID_INPUT"].includes(error.code)) notFound();
    return <p role="alert">{t("errors.UNAVAILABLE")}</p>;
  }
  return <><h1 className="text-2xl font-bold">{detail.discussion.title}</h1><p>{t("notice")}</p><p>{t("translationUnavailable")}</p><PostCard item={detail.discussion} />
    <h2 className="text-xl font-semibold">{t("replies")}</h2><p>{t("replyBound")}</p>{!detail.replies.length && <p>{t("emptyReplies")}</p>}
    {detail.replies.map(item => <PostCard key={item.id} item={item} reply />)}<h2>{t("reply")}</h2><PostForm discussionId={detail.discussion.id} /></>;
}
export default function DiscussionPage({ params }: { params: Promise<{ id: string }> }) { return <SupportShell><Content params={params} /></SupportShell>; }
