import { getTranslations } from "next-intl/server";
import type { PublicOpportunity } from "@/lib/features/opportunities/dto";
import { Badge } from "@/components/ui/badge";

export async function OpportunityFacts({ item }: { item: PublicOpportunity }) {
  const t = await getTranslations("opportunities");
  return <div className="student-meta">
    <Badge variant="secondary">{t(`deadlineStates.${item.deadlineState}`)}</Badge>
    <span>{t("deadline")}: {item.deadline || t("unknown")}</span>
    <span>{t("lastCheckedAt")}: {item.lastCheckedAt || t("unknown")}</span>
  </div>;
}
