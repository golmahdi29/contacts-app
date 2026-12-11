import { NextResponse } from "next/server";
import {
  DatabaseError,
  DatabaseUnavailableError,
  DuplicatePhoneError,
  NotFoundError,
  ValidationError,
} from "@/domain/errors";
import type { ContactFieldErrors } from "@/domain/contact";

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: ContactFieldErrors;
  };
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function apiFailure(
  code: string,
  message: string,
  status: number,
  fieldErrors?: ContactFieldErrors,
) {
  const body: ApiErrorBody = { error: { code, message } };
  if (fieldErrors) body.error.fieldErrors = fieldErrors;
  return NextResponse.json(body, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ValidationError) {
    return apiFailure(
      error.code,
      error.message,
      400,
      error.fieldErrors,
    );
  }

  if (error instanceof DuplicatePhoneError) {
    return apiFailure(error.code, error.message, 409, {
      phoneNumber: error.message,
    });
  }

  if (error instanceof NotFoundError) {
    return apiFailure(error.code, error.message, 404);
  }

  if (error instanceof DatabaseUnavailableError) {
    return apiFailure(error.code, error.message, 503);
  }

  if (error instanceof DatabaseError) {
    return apiFailure(error.code, error.message, 500);
  }

  const message = error instanceof Error ? error.message : String(error);
  console.error("[api] unexpected error:", message);
  return apiFailure(
    "INTERNAL_ERROR",
    "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.",
    500,
  );
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError({}, "بدنه درخواست معتبر نیست.");
  }
}
