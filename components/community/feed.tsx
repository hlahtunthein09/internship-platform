"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { feedFilter, type FeedItem, type PublicFeed } from "@/lib/features/community/contracts";
import { ExperienceTranslation } from "@/components/companies/experience-translation";

function Post({ item }: { item: FeedItem }) {
  const t = useTranslations("communityHome"), languages = useTranslations("contributions.languages"), opportunities = useTranslations("opportunities");
  if (item.type === "opportunity") {
    const post = item.data;
    return <article className="feed-post"><header><span className="post-type">{t("types.opportunity")}</span><span>{t("communityShared")}</span></header>
      <h2><Link href={`/opportunities/${post.id}`}>{post.title}</Link></h2><p className="post-body">{post.summary}</p>
      <p className="post-meta">{opportunities("deadline")}: {post.deadline ?? opportunities("unknown")} ({opportunities(`deadlineStates.${post.deadlineState}`)})</p>
      <p className="post-meta">{opportunities("lastCheckedAt")}: {post.lastCheckedAt ?? opportunities("unknown")}</p>
      <footer><Link href={`/opportunities/${post.id}`}>{t("viewOpportunity")}</Link>{post.companyId && <Link href={`/companies/${post.companyId}`}>{t("viewCompany")}</Link>}
        {post.sourceUrl && <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer">{t("originalSource")}</a>}</footer>
    </article>;
  }
  const post = item.data;
  const author = post.isAnonymous ? t("anonymous") : item.type === "experience" ? item.data.publicAuthorName : item.data.authorName;
  return <article className="feed-post"><header><span className="post-type">{t(`types.${item.type}`)}</span><span>{author}</span><span>{languages(post.originalLanguage)}</span></header>
    {item.type === "experience" ? <>
      <h2><Link href={`/companies/${item.data.companyId}`}>{item.data.companyName}</Link></h2>
      <p className="post-meta">{t("studentReported")}{item.data.occurredPeriod ? ` (${item.data.occurredPeriod})` : ""}</p>
      <ExperienceTranslation key={`${post.id}:${item.data.contentVersion}`} contentId={post.id} originalText={post.body} originalLanguage={post.originalLanguage} originalVersion={item.data.contentVersion} />
      <footer><Link href={`/companies/${item.data.companyId}`}>{t("viewCompany")}</Link><Link href={`/companies/${item.data.companyId}/contribute`}>{t("actions.experience")}</Link></footer>
    </> : <>
      {item.type === "question" && <h2><Link href={`/support/${post.id}`}>{item.data.title}</Link></h2>}
      <p className="post-body" lang={post.originalLanguage === "unknown" ? undefined : post.originalLanguage}>{post.body}</p>
      <footer><Link href={item.type === "question" ? `/support/${post.id}` : `/preparation/tips/${post.id}`}>{t(item.type === "question" ? "openDiscussion" : "readTip")}</Link></footer>
    </>}
  </article>;
}

export function CommunityFeed({ feed }: { feed: PublicFeed }) {
  const t = useTranslations("communityHome"), params = useSearchParams();
  const selected = feedFilter(params.get("type"));
  const items = feed.items.filter(item => selected === "all" || item.type === selected);
  const unavailable = feed.unavailable.filter(type => selected === "all" || type === selected);
  return <section className="community-feed" aria-label={t("feedLabel")}>
    <p className="feed-order">{t("ordering")}</p>
    {unavailable.length > 0 && <div className="feed-notice" role="alert"><p>{t("unavailable", { types: unavailable.map(type => t(`types.${type}`)).join(", ") })}</p><Link href={selected === "all" ? "/" : `/?type=${selected}`}>{t("retry")}</Link></div>}
    {items.length === 0 && unavailable.length === 0 && <div className="feed-notice"><p>{t("empty")}</p><Link href="/companies">{t("viewCompanies")}</Link></div>}
    {items.map(item => <Post key={`${item.type}:${item.data.id}`} item={item} />)}
  </section>;
}
