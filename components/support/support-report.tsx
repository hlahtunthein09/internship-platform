"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ReportControl } from "@/components/reports/report-control";
import { useDraftSession } from "@/components/community/use-draft-session";
import { reportActionId } from "@/lib/features/support/navigation";
import { SupportAction } from "./support-action";
import { SupportAuthPrompt, SupportSessionStatus } from "./support-session-status";
const noSelection = () => {};
function GuardedReport({ targetType, targetId, destination }: { targetType: "discussion" | "reply"; targetId: string; destination: string }) {
  const [active, setActive] = useState(false);
  const session = useDraftSession(active, noSelection), t = useTranslations("supportUX");
  return <>{active && <SupportSessionStatus session={session} destination={destination} />}<fieldset className="supportux-fields" key={session.revision} disabled={session.phase !== "ready"} hidden={session.phase === "expired"}>
    <ReportControl targetType={targetType} targetId={targetId} notice={t("reportPrivacy")} onOpen={() => setActive(true)} beforeSubmit={session.beforeSubmit} onUnauthenticated={session.expired} />
  </fieldset></>;
}
export function SupportReport({ signedIn, discussionId, targetType, targetId }: { signedIn: boolean; discussionId: string; targetType: "discussion" | "reply"; targetId: string }) {
  const t = useTranslations("support"), id = reportActionId(targetType, targetId), destination = `/support/${discussionId}#${id}`;
  return <SupportAction id={id}>{signedIn ? <GuardedReport key={`${targetType}:${targetId}`} targetType={targetType} targetId={targetId} destination={destination} /> : <details className="report-control"><summary>{t("report")}</summary><p className="supportux-meta">{t("reportNotice")}</p><SupportAuthPrompt destination={destination} /></details>}</SupportAction>;
}
