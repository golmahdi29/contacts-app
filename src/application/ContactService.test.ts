import { describe, expect, it, vi } from "vitest";
import type { Contact, ContactData } from "@/domain/contact";
import {
  DuplicatePhoneError,
  NotFoundError,
  ValidationError,
} from "@/domain/errors";
import type { IContactRepository } from "@/domain/repositories/IContactRepository";
import { ContactService } from "./ContactService";

function makeContact(overrides: Partial<Contact> = {}): Contact {
  return {
    contactId: 1,
    firstName: "علی",
    lastName: "رضایی",
    phoneNumber: "09121234567",
    alternativePhone: null,
    email: "ali@example.com",
    address: "تهران",
    description: null,
    ...overrides,
  };
}

function makeRepository(): IContactRepository {
  return {
    findAll: vi.fn().mockResolvedValue([]),
    findById: vi.fn().mockResolvedValue(null),
    search: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    update: vi.fn().mockResolvedValue(null),
    deleteById: vi.fn().mockResolvedValue(false),
    existsByPhone: vi.fn().mockResolvedValue(false),
  };
}

const validInput = {
  firstName: "  علی  ",
  lastName: " رضایی ",
  phoneNumber: "۰۹۱۲۱۲۳۴۵۶۷",
  alternativePhone: "",
  email: " ALI@Example.com ",
  address: " تهران ",
  description: "",
};

describe("ContactService.createContact", () => {
  it("creates a contact after normalizing and trimming valid input", async () => {
    const repository = makeRepository();
    const created = makeContact();
    vi.mocked(repository.create).mockResolvedValue(created);
    const service = new ContactService(repository);

    const result = await service.createContact(validInput);

    expect(result).toEqual(created);
    expect(repository.existsByPhone).toHaveBeenCalledWith("09121234567");
    expect(repository.create).toHaveBeenCalledWith({
      firstName: "علی",
      lastName: "رضایی",
      phoneNumber: "09121234567",
      alternativePhone: null,
      email: "ali@example.com",
      address: "تهران",
      description: null,
    } satisfies ContactData);
  });

  it("rejects a contact without a first name", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    const promise = service.createContact({ ...validInput, firstName: "   " });

    await expect(promise).rejects.toBeInstanceOf(ValidationError);
    await expect(promise).rejects.toMatchObject({
      fieldErrors: { firstName: expect.any(String) },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects a contact without a phone number", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(
      service.createContact({ ...validInput, phoneNumber: "" }),
    ).rejects.toMatchObject({
      fieldErrors: { phoneNumber: expect.any(String) },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects an invalid phone number", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(
      service.createContact({ ...validInput, phoneNumber: "12345" }),
    ).rejects.toMatchObject({
      fieldErrors: { phoneNumber: expect.any(String) },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(
      service.createContact({ ...validInput, email: "not-an-email" }),
    ).rejects.toMatchObject({
      fieldErrors: { email: expect.any(String) },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects an alternative phone equal to the main phone", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(
      service.createContact({
        ...validInput,
        alternativePhone: "09121234567",
      }),
    ).rejects.toMatchObject({
      fieldErrors: { alternativePhone: expect.any(String) },
    });
  });

  it("rejects a duplicate phone number", async () => {
    const repository = makeRepository();
    vi.mocked(repository.existsByPhone).mockResolvedValue(true);
    const service = new ContactService(repository);

    await expect(service.createContact(validInput)).rejects.toBeInstanceOf(
      DuplicatePhoneError,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });
});

describe("ContactService.getContactById", () => {
  it("returns the contact when it exists", async () => {
    const repository = makeRepository();
    const contact = makeContact();
    vi.mocked(repository.findById).mockResolvedValue(contact);
    const service = new ContactService(repository);

    await expect(service.getContactById("1")).resolves.toEqual(contact);
    expect(repository.findById).toHaveBeenCalledWith(1);
  });

  it("throws NotFoundError for a missing contact", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(service.getContactById(99)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it("throws NotFoundError for an invalid identifier", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(service.getContactById("abc")).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(repository.findById).not.toHaveBeenCalled();
  });
});

describe("ContactService.updateContact", () => {
  it("updates an existing contact", async () => {
    const repository = makeRepository();
    const existing = makeContact();
    const updated = makeContact({ firstName: "حسن", phoneNumber: "09120000000" });
    vi.mocked(repository.findById).mockResolvedValue(existing);
    vi.mocked(repository.update).mockResolvedValue(updated);
    const service = new ContactService(repository);

    const result = await service.updateContact(1, {
      ...validInput,
      firstName: "حسن",
      phoneNumber: "09120000000",
    });

    expect(result).toEqual(updated);
    expect(repository.existsByPhone).toHaveBeenCalledWith("09120000000", 1);
    expect(repository.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ firstName: "حسن", phoneNumber: "09120000000" }),
    );
  });

  it("throws NotFoundError when the contact does not exist", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(service.updateContact(5, validInput)).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("rejects duplicated phone numbers on update", async () => {
    const repository = makeRepository();
    vi.mocked(repository.findById).mockResolvedValue(makeContact());
    vi.mocked(repository.existsByPhone).mockResolvedValue(true);
    const service = new ContactService(repository);

    await expect(service.updateContact(1, validInput)).rejects.toBeInstanceOf(
      DuplicatePhoneError,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("validates the payload before updating", async () => {
    const repository = makeRepository();
    vi.mocked(repository.findById).mockResolvedValue(makeContact());
    const service = new ContactService(repository);

    await expect(
      service.updateContact(1, { ...validInput, email: "bad" }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(repository.update).not.toHaveBeenCalled();
  });
});

describe("ContactService.deleteContact", () => {
  it("deletes an existing contact", async () => {
    const repository = makeRepository();
    vi.mocked(repository.deleteById).mockResolvedValue(true);
    const service = new ContactService(repository);

    await expect(service.deleteContact("3")).resolves.toBeUndefined();
    expect(repository.deleteById).toHaveBeenCalledWith(3);
  });

  it("throws NotFoundError when deleting a missing contact", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(service.deleteContact(3)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe("ContactService.searchContacts", () => {
  it("returns an empty list for an empty term without hitting the repository", async () => {
    const repository = makeRepository();
    const service = new ContactService(repository);

    await expect(service.searchContacts("   ")).resolves.toEqual([]);
    expect(repository.search).not.toHaveBeenCalled();
  });

  it("returns repository matches for a term", async () => {
    const repository = makeRepository();
    const matches = [makeContact(), makeContact({ contactId: 2 })];
    vi.mocked(repository.search).mockResolvedValue(matches);
    const service = new ContactService(repository);

    await expect(service.searchContacts(" علی ")).resolves.toEqual(matches);
    expect(repository.search).toHaveBeenCalledWith("علی");
  });
});
