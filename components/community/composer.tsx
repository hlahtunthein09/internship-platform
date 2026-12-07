"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CONTENT_TYPES, contentType, feedFilter, communityUrl } from "@/lib/features/community/contracts";
import { authHref } from "@/lib/features/auth/navigation";
import { PostForm } from "@/components/support/post-form";
import { ContributionForm } from "@/components/contributions/contribution-form";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { TipForm } from "@/components/preparation/tip-form";
import { LoginForm } from "@/components/login-form";
import { CommunityLink } from "./community-link";

export function CommunityComposer({ signedIn, companies, companiesUnavailable }: {
  signedIn: boolean; companies: { id: string; name: string }[]; companiesUnavailable: boolean;
}) {
  const t = useTranslations("communityHome"), params = useSearchParams(), router = useRouter();
  const selected = contentType(params.get("compose")), filter = feedFilter(params.get("type"));
  const [companyId, setCompanyId] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const destination = communityUrl(filter, selected);
  const expired = () => setNeedsLogin(true);
  return <section id="composer" className="community-composer" aria-labelledby="composer-heading">
    <h2 id="composer-heading">{t("composeTitle")}</h2>
    <nav className="composer-types" aria-label={t("chooseType")}>
      {CONTENT_TYPES.map(type => <CommunityLink key={type} href={communityUrl(filter, type)} aria-current={selected === type ? "page" : undefined}>{t(`actions.${type}`)}</CommunityLink>)}
    </nav>
    {selected && <div className="composer-editor" key={selected}>
      <div className="composer-heading"><h3>{t(`actions.${selected}`)}</h3><CommunityLink href={communityUrl(filter)}>{t("close")}</CommunityLink></div>
      {!signedIn ? <div className="composer-auth"><p>{t("authNotice")}</p><Link href={authHref("/auth/login", destination)}>{t("loginContinue")}</Link><Link href={authHref("/auth/sign-up", destination)}>{t("createAccount")}</Link></div> : <>
        {needsLogin && <div role="region" aria-label={t("loginContinue")}><p role="status">{t("sessionExpired")}</p><LoginForm next={destination} onAuthenticated={() => { setNeedsLogin(false); router.refresh(); }} /></div>}
        <div hidden={needsLogin}>
          <p className="composer-rule">{t(selected === "experience" || selected === "opportunity" ? "pendingRule" : "publishedRule")}</p>
          {selected === "experience" && <>
            {companiesUnavailable ? <p role="alert">{t("companiesUnavailable")}</p> : <label className="composer-company">{t("company")}<select value={companyId} onChange={event => setCompanyId(event.target.value)}><option value="">{t("chooseCompany")}</option>{companies.map(company => <option key={company.id} value={company.id}>{company.name}</option>)}</select></label>}
            <Link href="/companies/suggest">{t("suggestCompany")}</Link>
            {companyId && <ContributionForm key={companyId} companyId={companyId} onUnauthenticated={expired} />}
          </>}
          {selected === "question" && <PostForm onUnauthenticated={expired} />}
          {selected === "opportunity" && <OpportunityForm companies={companies} onUnauthenticated={expired} />}
          {selected === "tip" && <TipForm onUnauthenticated={expired} />}
        </div>
      </>}
    </div>}
  </section>;
}
