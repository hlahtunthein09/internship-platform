"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CONTENT_TYPES, contentType, feedFilter, communityUrl } from "@/lib/features/community/contracts";
import { authHref } from "@/lib/features/auth/navigation";
import { PostForm } from "@/components/support/post-form";
import { ContributionForm } from "@/components/contributions/contribution-form";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { TipForm } from "@/components/preparation/tip-form";
import { LoginForm } from "@/components/login-form";
import { CommunityLink } from "./community-link";
import { GenericAvatar, CategoryIcon } from "./post-parts";
import { useDraftSession } from "./use-draft-session";
import { revealComposer } from "@/lib/features/community/composer-focus";

export function CommunityComposer({ signedIn, companies, companiesUnavailable }: {
  signedIn: boolean; companies: { id: string; name: string }[]; companiesUnavailable: boolean;
}) {
  const t = useTranslations("communityHome"), params = useSearchParams();
  const selected = contentType(params.get("compose")), filter = feedFilter(params.get("type"));
  const [companyId, setCompanyId] = useState("");
  const clearCompany = useCallback(() => setCompanyId(""), []);
  const session = useDraftSession(signedIn, clearCompany);
  const destination = communityUrl(filter, selected);
  const editorRef = useRef<HTMLDivElement>(null), headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!selected || !editorRef.current || !headingRef.current) return;
    const headerBottom = document.querySelector(".shell-header")?.getBoundingClientRect().bottom ?? 0;
    editorRef.current.style.scrollMarginTop = `${Math.max(0, headerBottom) + 16}px`;
    revealComposer(editorRef.current, headingRef.current, headerBottom, window.innerHeight);
  }, [selected]);
  return <section id="composer" className="community-composer" aria-labelledby="composer-heading">
    <h2 id="composer-heading" className="sr-only">{t("composeTitle")}</h2>
    <div className="composer-entry"><GenericAvatar /><CommunityLink className="composer-prompt" href={communityUrl(filter, selected ?? "question")} aria-controls="composer-editor" aria-expanded={!!selected}>{t("composerPrompt")}</CommunityLink></div>
    <nav className="composer-types" aria-label={t("chooseType")}>
      {CONTENT_TYPES.map(type => <CommunityLink key={type} href={communityUrl(filter, type)} aria-current={selected === type ? "page" : undefined}><CategoryIcon type={type} /><span>{t(`composeTypes.${type}`)}</span></CommunityLink>)}
    </nav>
    {selected && <div id="composer-editor" className="composer-editor" key={selected} ref={editorRef}>
      <div className="composer-heading"><h3 ref={headingRef} tabIndex={-1}>{t(`actions.${selected}`)}</h3><CommunityLink href={communityUrl(filter)}>{t("close")}</CommunityLink></div>
      {!signedIn ? <div className="composer-auth"><p>{t("authNotice")}</p><Link href={authHref("/auth/login", destination)}>{t("loginContinue")}</Link><Link href={authHref("/auth/sign-up", destination)}>{t("createAccount")}</Link></div> : <>
        {session.phase === "expired" && <div role="region" aria-label={t("loginContinue")}><p role="status">{t("sessionExpired")}</p><LoginForm next={destination} onAuthenticated={session.restored} /></div>}
        {session.accountChanged && <p className="draft-session-notice" role="status">{t("accountChanged")}</p>}
        {session.phase === "checking" && <p role="status" className="post-meta">{t("checkingSession")}</p>}
        {session.phase === "unavailable" && <p className="draft-session-notice" role="alert">{t("sessionUnavailable")} <button type="button" onClick={() => void session.retry()}>{t("retrySession")}</button></p>}
        <fieldset className="composer-fields" key={session.revision} hidden={session.phase === "expired"} disabled={session.phase !== "ready"}>
          <p className="composer-rule">{t(selected === "experience" || selected === "opportunity" ? "pendingRule" : "publishedRule")}</p>
          {selected === "experience" && <>
            {companiesUnavailable ? <p role="alert">{t("companiesUnavailable")}</p> : <label className="composer-company">{t("company")}<select value={companyId} onChange={event => setCompanyId(event.target.value)}><option value="">{t("chooseCompany")}</option>{companies.map(company => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label>}
            <Link href="/companies/suggest">{t("suggestCompany")}</Link>
            {companyId && <ContributionForm key={companyId} companyId={companyId} onUnauthenticated={session.expired} beforeSubmit={session.beforeSubmit} />}
          </>}
          {selected === "question" && <PostForm onUnauthenticated={session.expired} beforeSubmit={session.beforeSubmit} />}
          {selected === "opportunity" && <OpportunityForm companies={companies} onUnauthenticated={session.expired} beforeSubmit={session.beforeSubmit} />}
          {selected === "tip" && <TipForm onUnauthenticated={session.expired} beforeSubmit={session.beforeSubmit} />}
        </fieldset>
      </>}
    </div>}
  </section>;
}
