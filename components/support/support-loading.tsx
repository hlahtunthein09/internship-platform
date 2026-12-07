import { getTranslations } from "next-intl/server";
export async function SupportLoading() {
  const t = await getTranslations("supportUX");
  return <div className="supportux-loading" role="status" aria-busy="true"><p>{t("loading")}</p><div aria-hidden="true"><span /><span /><span /></div></div>;
}
