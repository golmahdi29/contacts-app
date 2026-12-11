import type { Contact } from "@/domain/contact";
import {
  DuplicatePhoneError,
  NotFoundError,
  ValidationError,
} from "@/domain/errors";
import type { IContactRepository } from "@/domain/repositories/IContactRepository";
import type { IContactService } from "@/domain/services/IContactService";
import {
  hasFieldErrors,
  validateContactInput,
} from "@/domain/validation";

function parseContactId(value: number | string): number {
  let contactId: number;

  if (typeof value === "number") {
    contactId = value;
  } else {
    const normalized = value.trim();
    contactId = /^\d+$/.test(normalized) ? Number(normalized) : Number.NaN;
  }

  if (!Number.isSafeInteger(contactId) || contactId <= 0) {
    throw new NotFoundError();
  }

  return contactId;
}

export class ContactService implements IContactService {
  constructor(private readonly repository: IContactRepository) {}

  listContacts(): Promise<Contact[]> {
    return this.repository.findAll();
  }

  async getContactById(contactId: number | string): Promise<Contact> {
    const contact = await this.repository.findById(parseContactId(contactId));
    if (!contact) throw new NotFoundError();
    return contact;
  }

  async createContact(input: unknown): Promise<Contact> {
    const { data, fieldErrors } = validateContactInput(input);
    if (hasFieldErrors(fieldErrors)) {
      throw new ValidationError(fieldErrors);
    }

    if (await this.repository.existsByPhone(data.phoneNumber)) {
      throw new DuplicatePhoneError();
    }

    return this.repository.create(data);
  }

  async updateContact(
    contactId: number | string,
    input: unknown,
  ): Promise<Contact> {
    const id = parseContactId(contactId);

    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError();

    const { data, fieldErrors } = validateContactInput(input);
    if (hasFieldErrors(fieldErrors)) {
      throw new ValidationError(fieldErrors);
    }

    if (await this.repository.existsByPhone(data.phoneNumber, id)) {
      throw new DuplicatePhoneError();
    }

    const updated = await this.repository.update(id, data);
    if (!updated) throw new NotFoundError();

    return updated;
  }

  async deleteContact(contactId: number | string): Promise<void> {
    const deleted = await this.repository.deleteById(
      parseContactId(contactId),
    );
    if (!deleted) throw new NotFoundError();
  }

  async searchContacts(query: string): Promise<Contact[]> {
    const term = query.trim();
    if (!term) return [];
    return this.repository.search(term);
  }
}
