// Next's development adapter can normalize request.url to localhost even when
// the incoming authority is 127.0.0.1. Bind Origin to the actual Host authority;
// do not trust client-supplied forwarded-host headers.
export function isSameOrigin(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(request.url);
    const authority = request.headers.get("host") ?? url.host;
    return origin === new URL(`${url.protocol}//${authority}`).origin;
  } catch { return false; }
}
