import { connection } from "next/server";
import {
  apiSuccess,
  handleApiError,
  readJsonBody,
} from "@/lib/api-response";
import { getContactService } from "@/lib/container";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  await connection();

  try {
    const { id } = await context.params;
    const contact = await getContactService().getContactById(id);
    return apiSuccess(contact);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  await connection();

  try {
    const { id } = await context.params;
    const input = await readJsonBody(request);
    const contact = await getContactService().updateContact(id, input);
    return apiSuccess(contact);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  await connection();

  try {
    const { id } = await context.params;
    await getContactService().deleteContact(id);
    return apiSuccess({ contactId: Number.parseInt(id, 10) });
  } catch (error) {
    return handleApiError(error);
  }
}
