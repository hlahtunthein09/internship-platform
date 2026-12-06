import "server-only";
import { contributionError, contributionJson } from "@/lib/features/contributions/http.server";
import { SuggestionDuplicateError } from "./service.server";
export function suggestionError(error: unknown) {
  return error instanceof SuggestionDuplicateError ? contributionJson({ error: { code: "DUPLICATE", message: "A company with this name and location already exists. Refresh matches and explicitly link a published company or reject the suggestion." } }, 409) : contributionError(error);
}
