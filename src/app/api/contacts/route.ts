import { connection } from "next/server";
import {
  apiSuccess,
  handleApiError,
  readJsonBody,
} from "@/lib/api-response";
import { getContactService } from "@/lib/container";

export async function GET() {
  await connection();

  try {
    const contacts = await getContactService().listContacts();
    return apiSuccess(contacts);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    const input = await readJsonBody(request);
    const contact = await getContactService().createContact(input);
    return apiSuccess(contact, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
