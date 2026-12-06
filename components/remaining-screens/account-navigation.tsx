import { getTranslations } from "next-intl/server";
import { WorkflowNavigation } from "./workflow-navigation";

export async function OwnNavigation() {
  const ui = await getTranslations("ui04"), contribution = await getTranslations("contributions"), opportunities = await getTranslations("opportunities"), suggestions = await getTranslations("suggestions"), preparation = await getTranslations("preparation"), support = await getTranslations("support");
  return <WorkflowNavigation label={ui("ownNavigation")} items={[
    { href: "/protected", label: ui("account") },
    { href: "/my/experiences", label: contribution("myTitle") },
    { href: "/my/opportunities", label: opportunities("myTitle") },
    { href: "/my/company-suggestions", label: suggestions("myTitle") },
    { href: "/my/preparation-tips", label: preparation("myTips") },
    { href: "/my/reports", label: support("myReports") },
  ]} />;
}

export async function AdminNavigation() {
  const ui = await getTranslations("ui04"), contribution = await getTranslations("contributions"), opportunities = await getTranslations("opportunities"), suggestions = await getTranslations("suggestions"), support = await getTranslations("support");
  return <WorkflowNavigation label={ui("adminNavigation")} items={[
    { href: "/protected", label: ui("account") },
    { href: "/admin/experiences", label: contribution("adminTitle") },
    { href: "/admin/opportunities", label: opportunities("adminTitle") },
    { href: "/admin/company-suggestions", label: suggestions("adminTitle") },
    { href: "/admin/reports", label: support("adminTitle") },
  ]} />;
}
