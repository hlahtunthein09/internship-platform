import type { QuestionInput, ReplyInput } from "./schemas";
export class SupportApiError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}
// No automatic mutation retries: a lost response may follow a committed write.
export async function supportCall<T>(path: string, method = "GET", input?: unknown): Promise<T> {
  try {
    const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store",
      ...(input === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }) });
    const result = await response.json();
    if (!response.ok) throw new SupportApiError(result.error?.code ?? "UNAVAILABLE");
    return result.data;
  } catch (error) { if (error instanceof SupportApiError) throw error; throw new SupportApiError("UNAVAILABLE"); }
}
export const askQuestion = (input: QuestionInput) => supportCall<{ id: string; status: "published" }>("/api/discussions", "POST", input);
export const addReply = (id: string, input: ReplyInput) => supportCall<{ id: string; status: "published" }>(`/api/discussions/${encodeURIComponent(id)}/replies`, "POST", input);
