import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listCompanies, getCompany } from "@/lib/features/companies/service.server";
import { listOpportunities } from "@/lib/features/opportunities/service.server";
import "@/components/student-screens/landing.css";

function DesignIcon({ asset, size }: { asset: string; size: number }) {
  return <Image src={`/design/ui03/landing-${asset}.svg`} alt="" width={size} height={size} unoptimized />;
}

async function LandingContent() {
  const t = await getTranslations("landing");
  const home = await getTranslations("home");
  const [companyResult, opportunityResult] = await Promise.allSettled([listCompanies(), listOpportunities()]);
  const companies = companyResult.status === "fulfilled" ? companyResult.value.items : [];
  const opportunities = opportunityResult.status === "fulfilled" ? opportunityResult.value : [];
  const details = await Promise.allSettled(companies.slice(0, 3).map(company => getCompany(company.id)));
  const experiences = details.flatMap(result => {
    if (result.status !== "fulfilled" || !result.value) return [];
    const { company, experiences } = result.value;
    return experiences.map(experience => ({ experience, company }));
  }).slice(0, 3);
  const opportunity = opportunities[0], company = companies[0], story = experiences[0];
  const experienceUnavailable = companyResult.status === "rejected" || details.some(result => result.status === "rejected");
  const features = [
    { key: "internships", asset: "c1f25", href: "/opportunities" },
    { key: "experiences", asset: "7bae7", href: "/companies" },
    { key: "community", asset: "d5784", href: "/support" },
    { key: "translation", asset: "c764c", href: "/companies" },
  ];
  const steps = [{ key: "explore", href: "/opportunities" }, { key: "learn", href: "/companies" }, { key: "grow", href: "/preparation" }];
  return <div className="student-landing">
    <main>
      <section className="landing-container landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow"><DesignIcon asset="458a6" size={16} />{t("eyebrow")}</p>
          <h1 id="landing-title">{t("titleFirst")}<br />{t("titleSecond")}</h1>
          <p className="landing-intro">{t("intro")}</p>
          <div className="landing-actions">
            <Button asChild className="landing-button"><Link href="/auth/sign-up">{t("getStarted")}<DesignIcon asset="e3237" size={18} /></Link></Button>
            <Button asChild variant="outline" className="landing-button"><Link href="/opportunities">{t("exploreOpportunities")}</Link></Button>
          </div>
          <p className="landing-hero-note"><DesignIcon asset="75959" size={16} />{t("heroNote")}</p>
        </div>
        <div className="landing-stage">
          <div className="landing-stage-backdrop" aria-hidden="true" />
          <div className="landing-orb landing-orb-top" aria-hidden="true" />
          <div className="landing-orb landing-orb-bottom" aria-hidden="true" />
          <span className="landing-decoration landing-decoration-one"><DesignIcon asset="9ac95" size={20} /></span>
          <span className="landing-decoration landing-decoration-two"><DesignIcon asset="8ce23" size={20} /></span>
          <span className="landing-decoration landing-decoration-three"><DesignIcon asset="62804" size={20} /></span>
          <span className="landing-decoration landing-decoration-four"><DesignIcon asset="d6634" size={18} /></span>
          <div className="landing-floating-stack">
            <Link href="/opportunities" className="landing-float landing-float-one"><span className="landing-float-icon"><DesignIcon asset="0d7ce" size={20} /></span><span className="landing-float-copy"><strong>{opportunity?.title ?? t("internshipsTitle")}</strong><span>{opportunity ? t("communityShared") : t(opportunityResult.status === "rejected" ? "unavailable" : "noOpportunities")}</span></span></Link>
            <Link href={story ? `/companies/${story.company.id}` : "/companies"} className="landing-float landing-float-two"><span className="landing-float-icon"><DesignIcon asset="a0f02" size={18} /></span><span className="landing-float-copy"><strong>{story?.company.name ?? t("experiencesTitle")}</strong><span className="landing-excerpt" lang={story?.experience.originalLanguage === "unknown" ? undefined : story?.experience.originalLanguage}>{story?.experience.body ?? t(experienceUnavailable ? "unavailable" : "noExperiences")}</span></span></Link>
            <Link href={company ? `/companies/${company.id}` : "/companies"} className="landing-float landing-float-three"><span className="landing-company-icon"><Building2 size={20} aria-hidden="true" /></span><span className="landing-float-copy"><strong>{company?.name ?? t("companyTitle")}</strong><span>{company ? `${company.industry} · ${company.location}` : t(companyResult.status === "rejected" ? "unavailable" : "noCompanies")}</span></span></Link>
          </div>
        </div>
      </section>
      <section className="landing-white-section" aria-labelledby="landing-features-title"><div className="landing-container">
        <div className="landing-section-heading"><h2 id="landing-features-title">{t("featuresTitle")}</h2><p>{t("featuresIntro")}</p></div>
        <div className="landing-feature-grid">{features.map(feature => <Card key={feature.key} className="landing-card landing-feature-card"><span className="landing-feature-icon"><DesignIcon asset={feature.asset} size={22} /></span><h3><Link href={feature.href}>{t(`${feature.key}Title`)}</Link></h3><p>{t(`${feature.key}Description`)}</p></Card>)}</div>
      </div></section>
      <section className="landing-container landing-steps-section" aria-labelledby="landing-steps-title">
        <div className="landing-section-heading"><h2 id="landing-steps-title">{t("stepsTitle")}</h2><p>{t("stepsIntro")}</p></div>
        <ol className="landing-steps">{steps.map((step, index) => <li key={step.key}><span className="landing-step-number">{index + 1}</span><h3><Link href={step.href}>{t(`${step.key}Title`)}</Link></h3><p>{t(`${step.key}Description`)}</p></li>)}</ol>
      </section>
      <section className="landing-white-section" aria-labelledby="landing-community-title"><div className="landing-container">
        <div className="landing-community-heading"><div><h2 id="landing-community-title">{t("communityHeading")}</h2><p>{t("communityIntro")}</p></div><Button asChild variant="outline" className="landing-button"><Link href="/support">{t("joinCommunity")}<DesignIcon asset="174b1" size={18} /></Link></Button></div>
        <div className="landing-community-grid">{[0, 1, 2].map(index => {
          const item = experiences[index];
          return <Card key={item?.experience.id ?? index} className="landing-card landing-preview-card">
            <div className="landing-preview-author"><span className="landing-preview-avatar"><DesignIcon asset="a0f02" size={18} /></span><div><strong>{item ? item.experience.isAnonymous ? t("anonymousStudent") : item.experience.publicAuthorName : t("experiencesTitle")}</strong>{item && <p>{t("studentReported")}</p>}</div></div>
            <h3>{item?.company.name ?? t("noExperiencesTitle")}</h3><p className="landing-story-excerpt" lang={item?.experience.originalLanguage === "unknown" ? undefined : item?.experience.originalLanguage}>{item?.experience.body ?? t(experienceUnavailable ? "unavailable" : "noExperiences")}</p>
            <Link className="landing-text-link" href={item ? `/companies/${item.company.id}` : "/companies"}>{t("readExperiences")}</Link>
          </Card>;
        })}</div>
      </div></section>
      <section className="landing-container landing-cta-wrap" aria-labelledby="landing-cta-title"><div className="landing-cta"><h2 id="landing-cta-title">{t("ctaTitle")}</h2><p>{t("ctaIntro")}</p><Button asChild className="landing-button"><Link href="/auth/sign-up">{t("joinInternConnect")}</Link></Button></div></section>
    </main>
    <footer className="landing-footer"><div className="landing-container landing-footer-inner"><div><Link href="/" className="landing-footer-brand"><DesignIcon asset="c5fa8" size={18} /><strong>InternConnect</strong></Link><p>{t("footerTagline")}</p></div><nav aria-label={t("footerNavigation")}><Link href="/opportunities">{t("exploreTitle")}</Link><Link href="/support">{t("communityTitle")}</Link><Link href="/resources">{t("resources")}</Link><Link href="/support/resources">{t("supportResources")}</Link></nav><p className="landing-disclaimer">{home("disclaimer")}</p></div></footer>
  </div>;
}
function LandingFallback() {
  return <main className="student-landing landing-loading" aria-busy="true"><p role="status">…</p></main>;
}
export default function Home() { return <Suspense fallback={<LandingFallback />}><LandingContent /></Suspense>; }
