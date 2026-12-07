import { getTranslations } from "next-intl/server";
import "./discovery.css";

export async function DiscoveryLoading() {
  const t = await getTranslations("discoveryUX");
  return <div className="discovery-loading" role="status" aria-busy="true"><p>{t("loading")}</p><div aria-hidden="true"><span /><span /><span /></div></div>;
}
