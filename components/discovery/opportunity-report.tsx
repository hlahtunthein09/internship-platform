"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ReportControl } from "@/components/reports/report-control";
import { useDraftSession } from "@/components/community/use-draft-session";
import { SupportAction } from "@/components/support/support-action";
import { SupportAuthPrompt, SupportSessionStatus } from "@/components/support/support-session-status";
const noSelection = () => {};
function GuardedReport({ targetId, destination }: { targetId: string; destination: string }) {
  const [active, setActive] = useState(false), session = useDraftSession(active, noSelection);
  return <>{active && <SupportSessionStatus session={session} destination={destination} />}
    <fieldset key={session.revision} className="opportunity-report-fields" disabled={active && session.phase !== "ready"} hidden={session.phase === "expired"}>
      <ReportControl targetType="opportunity" targetId={targetId} onOpen={() => setActive(true)} beforeSubmit={session.beforeSubmit} onUnauthenticated={session.expired} />
    </fieldset></>;
}
export function OpportunityReport({ targetId, destination, signedIn }: { targetId: string; destination: string; signedIn: boolean }) {
  const t = useTranslations("support");
  return <SupportAction id={`report-opportunity-${targetId}`}>{signedIn ? <GuardedReport targetId={targetId} destination={destination} /> : <details className="report-control"><summary>{t("report")}</summary><p className="post-meta">{t("reportNotice")}</p><SupportAuthPrompt destination={destination} /></details>}</SupportAction>;
}
