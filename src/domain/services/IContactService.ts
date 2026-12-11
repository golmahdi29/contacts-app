import type { Contact } from "../contact";

export interface IContactService {
  listContacts(): Promise<Contact[]>;
  getContactById(contactId: number | string): Promise<Contact>;
  createContact(input: unknown): Promise<Contact>;
  updateContact(contactId: number | string, input: unknown): Promise<Contact>;
  deleteContact(contactId: number | string): Promise<void>;
  searchContacts(query: string): Promise<Contact[]>;
}
