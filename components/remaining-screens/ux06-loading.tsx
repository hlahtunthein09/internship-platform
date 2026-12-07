import { getTranslations } from "next-intl/server";
export async function RemainingLoading() {
  const t = await getTranslations("contributions");
  return <div className="ux06-loading" role="status" aria-busy="true"><p>{t("loading")}</p><div aria-hidden="true"><span /><span /><span /></div></div>;
}
