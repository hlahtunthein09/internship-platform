import { ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";

export function isExampleSource(url: string | null) {
  if (!url) return false;
  try { const host = new URL(url).hostname; return host === "invalid" || host.endsWith(".invalid"); }
  catch { return false; }
}
export async function OpportunitySource({ url }: { url: string | null }) {
  const t = await getTranslations("communityHome"), ux = await getTranslations("opportunityFeed");
  if (!url) return null;
  return isExampleSource(url) ? <span className="opportunity-example-source"><ExternalLink size={18} aria-hidden="true" />{ux("exampleSource")}</span>
    : <a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={18} aria-hidden="true" />{t("postActions.source")}</a>;
}
