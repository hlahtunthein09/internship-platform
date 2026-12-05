import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

const SUPPORTED_LOCALES = ["en", "my", "th"] as const;
const DEFAULT_LOCALE = "en";

export default getRequestConfig(async () => {
  let locale: string = DEFAULT_LOCALE;

  try {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
    if (
      cookieLocale &&
      SUPPORTED_LOCALES.includes(
        cookieLocale as (typeof SUPPORTED_LOCALES)[number],
      )
    ) {
      locale = cookieLocale;
    }
  } catch {
    // cookies() unavailable during static generation — use default
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
