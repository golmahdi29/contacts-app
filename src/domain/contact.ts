export interface Contact {
  contactId: number;
  firstName: string;
  lastName: string | null;
  phoneNumber: string;
  alternativePhone: string | null;
  email: string | null;
  address: string | null;
  description: string | null;
}

export interface ContactData {
  firstName: string;
  lastName: string | null;
  phoneNumber: string;
  alternativePhone: string | null;
  email: string | null;
  address: string | null;
  description: string | null;
}

export type ContactField =
  | "firstName"
  | "lastName"
  | "phoneNumber"
  | "alternativePhone"
  | "email"
  | "address"
  | "description";

export type ContactFieldErrors = Partial<Record<ContactField, string>>;
