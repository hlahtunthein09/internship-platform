import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { resolveLocale } from "@/lib/features/localization/contracts";

const DEFAULT_LOCALE = "en";

export default getRequestConfig(async () => {
  let locale: string = DEFAULT_LOCALE;

  try {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
    locale = resolveLocale(cookieLocale);
  } catch {
    // cookies() unavailable during static generation — use default
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
