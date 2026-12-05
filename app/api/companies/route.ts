import { listCompanies } from "@/lib/features/companies/service.server";
import { companyJson, companyError } from "@/lib/features/companies/http.server";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  // Reject duplicate/unknown keys rather than silently broadening the request.
  if ([...params.keys()].some(key => key !== "q") || params.getAll("q").length > 1) {
    return companyJson({ error: { code: "INVALID_INPUT", message: "Invalid company request" } }, 400);
  }
  try {
    return companyJson({ data: await listCompanies({ q: params.get("q") ?? undefined }) });
  } catch (error) {
    return companyError(error);
  }
}
