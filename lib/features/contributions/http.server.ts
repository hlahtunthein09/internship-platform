import "server-only";
import { ContributionError } from "./service.server";
import { isSameOrigin } from "./request";

export function contributionJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
export function contributionError(error: unknown) {
  const code = error instanceof ContributionError ? error.code : "UNAVAILABLE";
  const statuses = { INVALID_INPUT: 400, UNAUTHENTICATED: 401, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409, UNAVAILABLE: 503 };
  const messages = { INVALID_INPUT: "Check the submitted fields.", UNAUTHENTICATED: "Please sign in.", FORBIDDEN: "Access denied.",
    NOT_FOUND: "This record is unavailable.", CONFLICT: "This decision is stale or not allowed. Refresh the list.", UNAVAILABLE: "Unable to complete the request. Please check your submissions before trying again." };
  return contributionJson({ error: { code, message: messages[code] } }, statuses[code]);
}
export async function mutationBody(request: Request) {
  if (!isSameOrigin(request)) {
    throw new ContributionError("FORBIDDEN");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new ContributionError("INVALID_INPUT");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ContributionError("INVALID_INPUT");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16000) { await reader.cancel(); throw new ContributionError("INVALID_INPUT"); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch { throw new ContributionError("INVALID_INPUT"); }
  finally { reader.releaseLock(); }
}
