import type { ConnectionPool } from "mssql";
import type { Contact, ContactData } from "@/domain/contact";
import {
  AppError,
  DatabaseError,
  DuplicatePhoneError,
} from "@/domain/errors";
import type { IContactRepository } from "@/domain/repositories/IContactRepository";
import { normalizePhone } from "@/domain/validation";

interface ContactRow {
  contactId: number;
  firstName: string;
  lastName: string | null;
  phoneNumber: string;
  alternativePhone: string | null;
  email: string | null;
  address: string | null;
  description: string | null;
}

const CONTACT_COLUMNS = `
  ContactId AS contactId,
  FirstName AS firstName,
  LastName AS lastName,
  PhoneNumber AS phoneNumber,
  AlternativePhone AS alternativePhone,
  Email AS email,
  Address AS address,
  Description AS description
`;

function mapContact(row: ContactRow): Contact {
  return {
    contactId: row.contactId,
    firstName: row.firstName,
    lastName: row.lastName,
    phoneNumber: row.phoneNumber,
    alternativePhone: row.alternativePhone,
    email: row.email,
    address: row.address,
    description: row.description,
  };
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;

  const candidate = error as {
    number?: number;
    code?: string;
    message?: string;
    originalError?: { message?: string; number?: number };
  };

  if (candidate.number === 2627 || candidate.number === 2601) return true;
  if (
    candidate.originalError?.number === 2627 ||
    candidate.originalError?.number === 2601
  ) {
    return true;
  }

  const message = `${candidate.message ?? ""} ${candidate.originalError?.message ?? ""}`;
  return /duplicate key|unique constraint|violation of unique|UNIQUE KEY/i.test(
    message,
  );
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_[\]]/g, (character) => `\\${character}`);
}

export class SqlContactRepository implements IContactRepository {
  constructor(
    private readonly poolProvider: () => Promise<ConnectionPool>,
  ) {}

  private handleError(error: unknown): never {
    if (error instanceof AppError) throw error;
    if (isUniqueViolation(error)) throw new DuplicatePhoneError();

    const message = error instanceof Error ? error.message : String(error);
    console.error("[contacts.repository] SQL error:", message);
    throw new DatabaseError();
  }

  async findAll(): Promise<Contact[]> {
    try {
      const pool = await this.poolProvider();
      const result = await pool
        .request()
        .query<ContactRow>(
          `SELECT ${CONTACT_COLUMNS} FROM dbo.Contacts ORDER BY ContactId DESC;`,
        );
      return result.recordset.map(mapContact);
    } catch (error) {
      this.handleError(error);
    }
  }

  async findById(contactId: number): Promise<Contact | null> {
    try {
      const pool = await this.poolProvider();
      const result = await pool
        .request()
        .input("contactId", contactId)
        .query<ContactRow>(
          `SELECT ${CONTACT_COLUMNS} FROM dbo.Contacts WHERE ContactId = @contactId;`,
        );
      const row = result.recordset[0];
      return row ? mapContact(row) : null;
    } catch (error) {
      this.handleError(error);
    }
  }

  async search(term: string): Promise<Contact[]> {
    try {
      const pool = await this.poolProvider();
      const rawPattern = `%${escapeLikePattern(term)}%`;
      const normalizedPhone = normalizePhone(term);
      const phonePattern = normalizedPhone
        ? `%${escapeLikePattern(normalizedPhone)}%`
        : rawPattern;

      const result = await pool
        .request()
        .input("rawPattern", rawPattern)
        .input("phonePattern", phonePattern)
        .query<ContactRow>(`
          SELECT ${CONTACT_COLUMNS}
          FROM dbo.Contacts
          WHERE FirstName LIKE @rawPattern ESCAPE '\\'
             OR LastName LIKE @rawPattern ESCAPE '\\'
             OR PhoneNumber LIKE @phonePattern ESCAPE '\\'
             OR AlternativePhone LIKE @phonePattern ESCAPE '\\'
             OR Email LIKE @rawPattern ESCAPE '\\'
             OR Address LIKE @rawPattern ESCAPE '\\'
             OR Description LIKE @rawPattern ESCAPE '\\'
          ORDER BY ContactId DESC;
        `);

      return result.recordset.map(mapContact);
    } catch (error) {
      this.handleError(error);
    }
  }

  async create(data: ContactData): Promise<Contact> {
    try {
      const pool = await this.poolProvider();
      const result = await pool
        .request()
        .input("firstName", data.firstName)
        .input("lastName", data.lastName)
        .input("phoneNumber", data.phoneNumber)
        .input("alternativePhone", data.alternativePhone)
        .input("email", data.email)
        .input("address", data.address)
        .input("description", data.description)
        .query<ContactRow>(`
          INSERT INTO dbo.Contacts
            (FirstName, LastName, PhoneNumber, AlternativePhone, Email, Address, Description)
          OUTPUT
            INSERTED.ContactId AS contactId,
            INSERTED.FirstName AS firstName,
            INSERTED.LastName AS lastName,
            INSERTED.PhoneNumber AS phoneNumber,
            INSERTED.AlternativePhone AS alternativePhone,
            INSERTED.Email AS email,
            INSERTED.Address AS address,
            INSERTED.Description AS description
          VALUES
            (@firstName, @lastName, @phoneNumber, @alternativePhone, @email, @address, @description);
        `);

      return mapContact(result.recordset[0]);
    } catch (error) {
      this.handleError(error);
    }
  }

  async update(contactId: number, data: ContactData): Promise<Contact | null> {
    try {
      const pool = await this.poolProvider();
      const result = await pool
        .request()
        .input("contactId", contactId)
        .input("firstName", data.firstName)
        .input("lastName", data.lastName)
        .input("phoneNumber", data.phoneNumber)
        .input("alternativePhone", data.alternativePhone)
        .input("email", data.email)
        .input("address", data.address)
        .input("description", data.description)
        .query<ContactRow>(`
          UPDATE dbo.Contacts
          SET FirstName = @firstName,
              LastName = @lastName,
              PhoneNumber = @phoneNumber,
              AlternativePhone = @alternativePhone,
              Email = @email,
              Address = @address,
              Description = @description
          OUTPUT
            INSERTED.ContactId AS contactId,
            INSERTED.FirstName AS firstName,
            INSERTED.LastName AS lastName,
            INSERTED.PhoneNumber AS phoneNumber,
            INSERTED.AlternativePhone AS alternativePhone,
            INSERTED.Email AS email,
            INSERTED.Address AS address,
            INSERTED.Description AS description
          WHERE ContactId = @contactId;
        `);

      const row = result.recordset[0];
      return row ? mapContact(row) : null;
    } catch (error) {
      this.handleError(error);
    }
  }

  async deleteById(contactId: number): Promise<boolean> {
    try {
      const pool = await this.poolProvider();
      const result = await pool
        .request()
        .input("contactId", contactId)
        .query("DELETE FROM dbo.Contacts WHERE ContactId = @contactId;");

      return (result.rowsAffected[0] ?? 0) > 0;
    } catch (error) {
      this.handleError(error);
    }
  }

  async existsByPhone(
    phoneNumber: string,
    excludeContactId?: number,
  ): Promise<boolean> {
    try {
      const pool = await this.poolProvider();
      const request = pool.request().input("phoneNumber", phoneNumber);

      let whereClause = "PhoneNumber = @phoneNumber";
      if (excludeContactId !== undefined) {
        request.input("excludeContactId", excludeContactId);
        whereClause += " AND ContactId <> @excludeContactId";
      }

      const result = await request.query<{ found: number }>(`
        SELECT TOP (1) 1 AS found
        FROM dbo.Contacts
        WHERE ${whereClause};
      `);

      return result.recordset.length > 0;
    } catch (error) {
      this.handleError(error);
    }
  }
}
