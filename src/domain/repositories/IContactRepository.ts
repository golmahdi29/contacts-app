import type { Contact, ContactData } from "../contact";

export interface IContactRepository {
  findAll(): Promise<Contact[]>;
  findById(contactId: number): Promise<Contact | null>;
  search(term: string): Promise<Contact[]>;
  create(data: ContactData): Promise<Contact>;
  update(contactId: number, data: ContactData): Promise<Contact | null>;
  deleteById(contactId: number): Promise<boolean>;
  existsByPhone(phoneNumber: string, excludeContactId?: number): Promise<boolean>;
}
