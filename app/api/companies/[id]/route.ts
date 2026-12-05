import { getCompany } from "@/lib/features/companies/service.server";
import { companyJson, companyError } from "@/lib/features/companies/http.server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const result = await getCompany((await params).id);
    return result
      ? companyJson({ data: result })
      : companyJson({ error: { code: "NOT_FOUND", message: "Company not found" } }, 404);
  } catch (error) {
    return companyError(error);
  }
}
