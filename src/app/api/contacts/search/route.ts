import { connection } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getContactService } from "@/lib/container";

export async function GET(request: Request) {
  await connection();

  try {
    const query = new URL(request.url).searchParams.get("q") ?? "";
    const contacts = await getContactService().searchContacts(query);
    return apiSuccess(contacts);
  } catch (error) {
    return handleApiError(error);
  }
}
