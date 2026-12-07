import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { PublicPost } from "@/lib/features/support/dto";
import { PostHeader } from "@/components/community/post-parts";
import { SupportReport } from "./support-report";

export async function SupportPost({ item, discussionId = item.id, reply = false, original = false, signedIn }: { item: PublicPost; discussionId?: string; reply?: boolean; original?: boolean; signedIn: boolean }) {
  const t = await getTranslations("support"), ux = await getTranslations("supportUX"), languages = await getTranslations("contributions.languages");
  return <PublicTranslation contentType={reply ? "reply" : "question"} contentId={item.id} fields={{ body: item.body, ...(!reply && item.title ? { title: item.title } : {}) }} originalLanguage={item.originalLanguage}><article className="feed-post supportux-post" id={reply ? `reply-${item.id}` : `question-${item.id}`}>
    <PostHeader type="question" author={item.isAnonymous ? t("anonymous") : item.authorName ?? t("community")} category={ux(reply ? "replyCategory" : "questionCategory")} language={languages(item.originalLanguage)} />
    {item.title && (original ? <h1><TranslatedText field="title" original={item.title} /></h1> : <h2><Link href={`/support/${item.id}`}><TranslatedText field="title" original={item.title} /></Link></h2>)}
    <p className="post-body" lang={item.originalLanguage === "unknown" ? undefined : item.originalLanguage}><TranslatedText field="body" original={item.body} /></p><TranslationControls />
    {!reply && <footer className="post-actions"><Link href={`/support/${discussionId}#reply`}><MessageCircle size={18} aria-hidden="true" />{ux("replyAction")}</Link></footer>}
    <SupportReport signedIn={signedIn} discussionId={discussionId} targetType={reply ? "reply" : "discussion"} targetId={item.id} />
  </article></PublicTranslation>;
}
