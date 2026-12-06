export const UI_LOCALES = ["en", "my", "th"] as const;
export type UiLocale = typeof UI_LOCALES[number];
export function resolveLocale(value: unknown): UiLocale {
  return UI_LOCALES.includes(value as UiLocale) ? value as UiLocale : "en";
}
export function authErrorKey(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? error.code : null;
  if (code === "invalid_credentials") return "invalidCredentials";
  if (code === "email_not_confirmed") return "confirmFirst";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "rateLimited";
  return "requestFailed";
}
