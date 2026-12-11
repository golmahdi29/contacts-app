const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

const AVATAR_TONES = [
  "bg-emerald-100 text-emerald-700 ring-emerald-200",
  "bg-sky-100 text-sky-700 ring-sky-200",
  "bg-amber-100 text-amber-700 ring-amber-200",
  "bg-rose-100 text-rose-700 ring-rose-200",
  "bg-violet-100 text-violet-700 ring-violet-200",
  "bg-teal-100 text-teal-700 ring-teal-200",
];

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "—";

  if (!/^0\d{10}$/.test(phone)) return toPersianDigits(phone);

  const groups = phone.startsWith("09")
    ? [phone.slice(0, 4), phone.slice(4, 7), phone.slice(7)]
    : [phone.slice(0, 3), phone.slice(3, 7), phone.slice(7)];

  return toPersianDigits(groups.join(" "));
}

export function getDisplayName(
  firstName: string,
  lastName?: string | null,
): string {
  return [firstName, lastName ?? ""].filter(Boolean).join(" ");
}

export function getInitials(firstName: string, lastName?: string | null) {
  const first = firstName.trim().charAt(0);
  const last = lastName?.trim().charAt(0) ?? "";
  return `${first}${last}` || "؟";
}

export function getAvatarTone(seed: string): string {
  const total = Array.from(seed).reduce(
    (sum, character) => sum + (character.codePointAt(0) ?? 0),
    0,
  );
  return AVATAR_TONES[total % AVATAR_TONES.length];
}
