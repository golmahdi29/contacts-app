import type { ContactFieldErrors } from "./contact";

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(
    public readonly fieldErrors: ContactFieldErrors = {},
    message = "اطلاعات وارد شده معتبر نیست.",
  ) {
    super("VALIDATION_ERROR", message);
  }
}

export class DuplicatePhoneError extends AppError {
  constructor(message = "این شماره تلفن قبلاً برای مخاطب دیگری ثبت شده است.") {
    super("DUPLICATE_PHONE", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "مخاطب موردنظر یافت نشد.") {
    super("NOT_FOUND", message);
  }
}

export class DatabaseUnavailableError extends AppError {
  constructor(
    message = "اتصال به پایگاه داده برقرار نشد. لطفاً دوباره تلاش کنید.",
  ) {
    super("DATABASE_UNAVAILABLE", message);
  }
}

export class DatabaseError extends AppError {
  constructor(message = "خطایی در ارتباط با پایگاه داده رخ داد.") {
    super("DATABASE_ERROR", message);
  }
}
