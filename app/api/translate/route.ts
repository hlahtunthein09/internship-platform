import { isSameOrigin } from "@/lib/features/contributions/request";
import { translatePublicContent } from "@/lib/features/translation/service.server";
import { TranslationError } from "@/lib/features/translation/contracts";

function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) throw new TranslationError("FORBIDDEN");
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      throw new TranslationError("INVALID_INPUT");
    }
    // ID-only contract: bounded stream protects quota/API boundary before parsing.
    const reader = request.body?.getReader();
    if (!reader) throw new TranslationError("INVALID_INPUT");
    let text = ""; const decoder = new TextDecoder("utf-8", { fatal: true }); let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 2048) { await reader.cancel(); throw new TranslationError("INVALID_INPUT"); }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
    } catch { throw new TranslationError("INVALID_INPUT"); }
    finally { reader.releaseLock(); }
    let input: unknown;
    try { input = JSON.parse(text); } catch { throw new TranslationError("INVALID_INPUT"); }
    return json({ data: await translatePublicContent(input) });
  } catch (error) {
    const code = error instanceof TranslationError ? error.code : "UNAVAILABLE";
    const statuses = { INVALID_INPUT: 400, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409, QUOTA_EXCEEDED: 429,
      PROVIDER_UNAVAILABLE: 503, PROVIDER_FAILED: 502, CACHE_FAILED: 503, UNAVAILABLE: 503 };
    const messages = { INVALID_INPUT: "Invalid translation request.", FORBIDDEN: "Access denied.", NOT_FOUND: "Public content unavailable.",
      CONFLICT: "The source changed. Reload before translating.", QUOTA_EXCEEDED: "Translation quota reached. Original text remains available.",
      PROVIDER_UNAVAILABLE: "Translation provider is not configured or enabled. Original text remains available.",
      PROVIDER_FAILED: "Translation provider failed. Original text remains available.", CACHE_FAILED: "Translation cache unavailable. Original text remains available.",
      UNAVAILABLE: "Translation unavailable. Original text remains available." };
    return json({ error: { code, message: messages[code] } }, statuses[code]);
  }
}
