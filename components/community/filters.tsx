"use client";
import { CommunityLink as Link } from "./community-link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CONTENT_TYPES, contentType, feedFilter, communityUrl } from "@/lib/features/community/contracts";

export function FeedFilters() {
  const t = useTranslations("communityHome"), params = useSearchParams();
  const active = feedFilter(params.get("type")), compose = contentType(params.get("compose"));
  return <nav className="feed-filters" aria-label={t("filters")}>
    {(["all", ...CONTENT_TYPES] as const).map(type => <Link key={type} href={communityUrl(type, compose)} scroll={false}
      aria-current={active === type ? "page" : undefined}>{t(`types.${type}`)}</Link>)}
  </nav>;
}
