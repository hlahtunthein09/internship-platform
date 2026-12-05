import "server-only";
import { CompanyReadError } from "./service.server";

export function companyJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function companyError(error: unknown) {
  if (error instanceof CompanyReadError && error.code === "INVALID_INPUT") {
    return companyJson({ error: { code: "INVALID_INPUT", message: "Invalid company request" } }, 400);
  }
  return companyJson({ error: { code: "UNAVAILABLE", message: "Company information is temporarily unavailable" } }, 503);
}
