import { MessagesSquare } from "lucide-react";
import { ScreenHeader, ScreenPanel } from "@/components/remaining-screens/screen";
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
  return <div className="remaining-screen"><ScreenHeader title={detail.discussion.title ?? t("title")} description={t("notice")} icon={<MessagesSquare />}><p className="workflow-meta">{t("translationUnavailable")}</p></ScreenHeader><PostCard item={detail.discussion} />
    <ScreenPanel><h2>{t("replies")}</h2><p className="workflow-meta">{t("replyBound")}</p>{!detail.replies.length && <p className="workflow-empty">{t("emptyReplies")}</p>}</ScreenPanel>
    <div className="workflow-list">{detail.replies.map(item => <PostCard key={item.id} item={item} reply />)}</div><ScreenPanel><h2>{t("reply")}</h2><PostForm discussionId={detail.discussion.id} /></ScreenPanel></div>;
}
export default function DiscussionPage({ params }: { params: Promise<{ id: string }> }) { return <SupportShell><Content params={params} /></SupportShell>; }
