import type { ContactData, ContactFieldErrors } from "./contact";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IRANIAN_PHONE_PATTERN = /^0\d{10}$/;

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export interface ValidationResult {
  data: ContactData;
  fieldErrors: ContactFieldErrors;
}

export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    if (persianIndex >= 0) return String(persianIndex);
    return String(ARABIC_DIGITS.indexOf(digit));
  });
}

export function normalizePhone(value: string): string {
  return normalizeDigits(value)
    .replace(/[^\d+]/g, "")
    .replace(/^\+98/, "0")
    .replace(/^0098/, "0");
}

export function isValidIranianPhone(value: string): boolean {
  return IRANIAN_PHONE_PATTERN.test(value);
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value);
}

function readText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function optionalText(
  value: unknown,
  field: "lastName" | "address" | "description",
  maxLength: number,
  label: string,
  fieldErrors: ContactFieldErrors,
): string | null {
  const text = readText(value).trim();
  if (!text) return null;
  if (text.length > maxLength) {
    fieldErrors[field] = `${label} نمی‌تواند بیش از ${maxLength} نویسه باشد.`;
  }
  return text;
}

export function validateContactInput(input: unknown): ValidationResult {
  const fieldErrors: ContactFieldErrors = {};
  const source =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {};

  const firstName = readText(source.firstName).trim();
  if (!firstName) {
    fieldErrors.firstName = "نام الزامی است.";
  } else if (firstName.length > 100) {
    fieldErrors.firstName = "نام نمی‌تواند بیش از ۱۰۰ نویسه باشد.";
  }

  const lastName = optionalText(
    source.lastName,
    "lastName",
    100,
    "نام خانوادگی",
    fieldErrors,
  );
  const address = optionalText(
    source.address,
    "address",
    500,
    "نشانی",
    fieldErrors,
  );
  const description = optionalText(
    source.description,
    "description",
    1000,
    "توضیحات",
    fieldErrors,
  );

  const rawPhoneNumber = readText(source.phoneNumber).trim();
  const phoneNumber = normalizePhone(rawPhoneNumber);
  if (!rawPhoneNumber) {
    fieldErrors.phoneNumber = "شماره تلفن الزامی است.";
  } else if (!isValidIranianPhone(phoneNumber)) {
    fieldErrors.phoneNumber =
      "شماره تلفن معتبر نیست. نمونه صحیح: ۰۹۱۲۳۴۵۶۷۸۹ یا ۰۲۱۱۲۳۴۵۶۷۸";
  }

  const rawAlternativePhone = readText(source.alternativePhone).trim();
  const alternativePhone = rawAlternativePhone
    ? normalizePhone(rawAlternativePhone)
    : null;
  if (alternativePhone) {
    if (!isValidIranianPhone(alternativePhone)) {
      fieldErrors.alternativePhone =
        "شماره تلفن جایگزین معتبر نیست. نمونه صحیح: ۰۲۱۱۲۳۴۵۶۷۸";
    } else if (alternativePhone === phoneNumber) {
      fieldErrors.alternativePhone =
        "شماره تلفن جایگزین نباید با شماره تلفن اصلی یکسان باشد.";
    }
  }

  const rawEmail = readText(source.email).trim().toLowerCase();
  const email = rawEmail || null;
  if (email) {
    if (email.length > 200) {
      fieldErrors.email = "ایمیل نمی‌تواند بیش از ۲۰۰ نویسه باشد.";
    } else if (!isValidEmail(email)) {
      fieldErrors.email = "قالب ایمیل معتبر نیست.";
    }
  }

  return {
    data: {
      firstName,
      lastName,
      phoneNumber,
      alternativePhone,
      email,
      address,
      description,
    },
    fieldErrors,
  };
}

export function hasFieldErrors(fieldErrors: ContactFieldErrors): boolean {
  return Object.keys(fieldErrors).length > 0;
}
