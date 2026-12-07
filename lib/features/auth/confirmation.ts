import type { EmailOtpType } from "@supabase/supabase-js";

// Keep the token-hash endpoint limited to supported email flows, not arbitrary SDK strings.
const OTP_TYPES = ["signup", "invite", "magiclink", "recovery", "email_change", "email"] as const satisfies readonly EmailOtpType[];
type SupportedOtpType = typeof OTP_TYPES[number];
type VerificationInput = { token_hash: string; type: SupportedOtpType };
type Verify = (input: VerificationInput) => Promise<{ error: { code?: string } | null }>;

const DESTINATIONS = new Set([
  "/", "/protected", "/resources", "/opportunities", "/opportunities/submit", "/companies", "/companies/suggest",
  "/support", "/support/ask", "/support/resources", "/preparation", "/preparation/contribute",
  "/my/experiences", "/my/opportunities", "/my/company-suggestions", "/my/preparation-tips", "/my/reports",
  "/admin/experiences", "/admin/opportunities", "/admin/company-suggestions", "/admin/reports",
  "/auth/login", "/auth/sign-up", "/auth/sign-up-success", "/auth/forgot-password", "/auth/update-password",
]);
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const DETAIL = new RegExp(`^/(?:opportunities/${UUID}|companies/${UUID}(?:/contribute)?|support/${UUID}|preparation/tips/${UUID})$`, "i");
const OPPORTUNITY_DETAIL = new RegExp(`^/opportunities/${UUID}$`, "i");
const COMPANY_CONTEXT = new RegExp(`^/companies/${UUID}(?:/contribute)?$`, "i");
const SEARCH_KEYS: Record<string, readonly string[]> = {
  "/": ["type", "compose"],
  "/resources": ["q", "category"], "/companies": ["q"], "/opportunities": ["q"], "/support/resources": ["q", "kind"],
  "/companies/suggest": ["q"],
};
const CONTROL_OR_BACKSLASH = /[\u0000-\u001f\u007f\\]/;

export function validateAuthDestination(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.trim() !== value || value.length > 2000 || CONTROL_OR_BACKSLASH.test(value)) return null;
  try {
    if (CONTROL_OR_BACKSLASH.test(decodeURIComponent(value))) return null;
    const path = value.split(/[?#]/, 1)[0];
    // Do not allow URL normalization, encoded path separators or dot-segment tricks.
    if (path.includes("%")) return null;
    const url = new URL(value, "https://internal.invalid");
    if (url.origin !== "https://internal.invalid" || url.pathname !== path || (!DESTINATIONS.has(path) && !DETAIL.test(path))) return null;
    // Canonical discovery/company links retain bounded search through authentication.
    const searchKeys = SEARCH_KEYS[path] ?? (OPPORTUNITY_DETAIL.test(path) || COMPANY_CONTEXT.test(path) ? ["q"] : []);
    for (const key of url.searchParams.keys()) {
      if (!searchKeys.includes(key) || url.searchParams.getAll(key).length !== 1) return null;
      const term = url.searchParams.get(key)!;
      if (key === "type" && !["all", "experience", "question", "opportunity", "tip"].includes(term)) return null;
      if (key === "compose" && !["experience", "question", "opportunity", "tip"].includes(term)) return null;
      if (key === "q" && term.length > 100) return null;
      if (key === "category" && !["", "job-board", "preparation", "guide", "networking"].includes(term)) return null;
      if (key === "kind" && !["all", "guideline", "contact", "external"].includes(term)) return null;
    }
    if (url.hash && !/^#[a-z][a-z0-9_-]{0,99}$/i.test(url.hash)) return null;
    return value;
  } catch { return null; }
}

export function confirmationErrorCode(code: unknown) {
  switch (code) {
    case "invalid_link": case "invalid_destination": case "link_expired": case "rate_limited": case "confirmation_failed": return code;
    default: return "confirmation_failed";
  }
}

export function confirmationErrorKey(code: unknown) {
  switch (code) {
    case "invalid_link": return "invalidConfirmation";
    case "invalid_destination": return "invalidDestination";
    case "link_expired": return "confirmationExpired";
    case "rate_limited": return "rateLimited";
    default: return "confirmationFailed";
  }
}

export async function confirmAuthentication(searchParams: URLSearchParams, verify: Verify): Promise<string> {
  for (const key of ["token_hash", "type", "next"]) {
    if (searchParams.getAll(key).length > 1) return "/auth/error?code=invalid_link";
  }
  const token = searchParams.get("token_hash"), type = searchParams.get("type");
  if (!token || token.trim() !== token || token.length > 2048 || CONTROL_OR_BACKSLASH.test(token) || !OTP_TYPES.includes(type as SupportedOtpType)) return "/auth/error?code=invalid_link";
  const destination = validateAuthDestination(searchParams.get("next") ?? (type === "recovery" ? "/auth/update-password" : "/"));
  if (!destination) return "/auth/error?code=invalid_destination";
  try {
    const { error } = await verify({ token_hash: token, type: type as SupportedOtpType });
    if (!error) return destination;
    if (error.code === "otp_expired") return "/auth/error?code=link_expired";
    if (error.code === "over_request_rate_limit" || error.code === "over_email_send_rate_limit") return "/auth/error?code=rate_limited";
  } catch { /* Never expose transport/provider detail or retry an ambiguous verification. */ }
  return "/auth/error?code=confirmation_failed";
}
