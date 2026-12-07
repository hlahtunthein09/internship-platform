import { getTranslations } from "next-intl/server";
import "./company-ux.css";
export async function CompanyLoading() {
  const t = await getTranslations("companyUX");
  return <div className="companyux-loading" role="status" aria-busy="true"><p>{t("loading")}</p><div aria-hidden="true"><span /><span /><span /></div></div>;
}
