"use client";
import { PublicTranslation, TranslatedText, TranslationControls } from "@/components/translation/public-translation";
import { isExampleSource } from "@/lib/features/discovery/source";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, Building2, ExternalLink, MessageCircle, NotebookPen, BookOpen } from "lucide-react";
import { feedFilter, type FeedItem, type PublicFeed } from "@/lib/features/community/contracts";
import { ExperienceTranslation } from "@/components/companies/experience-translation";
import { PostHeader } from "./post-parts";

function Post({ item }: { item: FeedItem }) {
  const t = useTranslations("communityHome"), languages = useTranslations("contributions.languages"), opportunities = useTranslations("opportunities");
  const locale = useLocale(), source = useTranslations("opportunityFeed");
  if (item.type === "opportunity") {
    const post = item.data;
    return <PublicTranslation contentType="opportunity" contentId={post.id} fields={{ title: post.title, summary: post.summary }}><article className="feed-post"><PostHeader type={item.type} author={t("communityShared")} category={t("types.opportunity")} />
      <h2><Link href={`/opportunities/${post.id}`}><TranslatedText field="title" original={post.title} /></Link></h2><p className="post-body"><TranslatedText field="summary" original={post.summary} /></p><TranslationControls />{isExampleSource(post.sourceUrl) && <p className="opportunity-synthetic-note">{source("syntheticNotice")}</p>}
      <p className="post-meta">{opportunities("deadline")}: {post.deadline ?? opportunities("unknown")} ({opportunities(`deadlineStates.${post.deadlineState}`)})</p>
      <p className="post-meta">{opportunities("lastCheckedAt")}: {post.lastCheckedAt ?? opportunities("unknown")}</p>
      <footer className="post-actions"><Link href={`/opportunities/${post.id}`}><ArrowUpRight aria-hidden="true" size={18} />{t("postActions.details")}</Link>{post.companyId && <Link href={`/companies/${post.companyId}`}><Building2 aria-hidden="true" size={18} />{t("postActions.company")}</Link>}
        {post.sourceUrl && (isExampleSource(post.sourceUrl) ? <span className="opportunity-example-source">{source("exampleSource")}</span> : <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" size={18} />{t("postActions.source")}</a>)}</footer>
    </article></PublicTranslation>;
  }
  const post = item.data;
  const author = post.isAnonymous ? t("anonymous") : item.type === "experience" ? item.data.publicAuthorName : item.data.authorName;
  return <PublicTranslation contentType={item.type} contentId={post.id} fields={{ body: post.body, ...(item.type === "question" ? { title: item.data.title } : {}) }} originalLanguage={post.originalLanguage}><article className="feed-post"><PostHeader type={item.type} author={author ?? t("communityShared")} category={t(`types.${item.type}`)} language={languages(post.originalLanguage)} />
    {item.type === "experience" ? <>
      <h2><Link href={`/companies/${item.data.companyId}`}>{item.data.companyName}</Link></h2>
      <p className="post-meta">{t("studentReported")}{item.data.occurredPeriod ? ` (${item.data.occurredPeriod})` : ""}</p>
      <ExperienceTranslation compact key={`${post.id}:${item.data.contentVersion}:${locale}`} contentId={post.id} originalText={post.body} originalLanguage={post.originalLanguage} originalVersion={item.data.contentVersion} />
      <footer className="post-actions"><Link href={`/companies/${item.data.companyId}`}><Building2 aria-hidden="true" size={18} />{t("postActions.company")}</Link><Link href={`/companies/${item.data.companyId}/contribute`}><NotebookPen aria-hidden="true" size={18} />{t("postActions.shareExperience")}</Link></footer>
    </> : <>
      {item.type === "question" && <h2><Link href={`/support/${post.id}`}><TranslatedText field="title" original={item.data.title ?? ""} /></Link></h2>}
      <p className="post-body" lang={post.originalLanguage === "unknown" ? undefined : post.originalLanguage}><TranslatedText field="body" original={post.body} /></p><TranslationControls />
      <footer className="post-actions"><Link href={item.type === "question" ? `/support/${post.id}` : `/preparation/tips/${post.id}`}>{item.type === "question" ? <MessageCircle aria-hidden="true" size={18} /> : <BookOpen aria-hidden="true" size={18} />}{t(item.type === "question" ? "postActions.reply" : "postActions.readTip")}</Link></footer>
    </>}
  </article></PublicTranslation>;
}

export function CommunityFeed({ feed }: { feed: PublicFeed }) {
  const t = useTranslations("communityHome"), params = useSearchParams();
  const selected = feedFilter(params.get("type"));
  const items = feed.items.filter(item => selected === "all" || item.type === selected);
  const unavailable = feed.unavailable.filter(type => selected === "all" || type === selected);
  return <section className="community-feed" aria-label={t("feedLabel")}>
    {unavailable.length > 0 && <div className="feed-notice" role="alert"><p>{t("unavailable", { types: unavailable.map(type => t(`types.${type}`)).join(", ") })}</p><Link href={selected === "all" ? "/" : `/?type=${selected}`}>{t("retry")}</Link></div>}
    {items.length === 0 && unavailable.length === 0 && <div className="feed-notice"><p>{t("empty")}</p><Link href="/companies">{t("viewCompanies")}</Link></div>}
    {items.map(item => <Post key={`${item.type}:${item.data.id}`} item={item} />)}
    <details className="community-notes"><summary>{t("aboutCommunity")}</summary><p>{t("demoNotice")}</p><p>{t("privacyNotice")}</p></details>
  </section>;
}
