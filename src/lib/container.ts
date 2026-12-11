import { ContactService } from "@/application/ContactService";
import type { IContactService } from "@/domain/services/IContactService";
import { getPool } from "@/infrastructure/db/pool";
import { SqlContactRepository } from "@/infrastructure/repositories/SqlContactRepository";

/**
 * Composition root: the only place where the concrete SQL Server repository is
 * wired to the business service. Route handlers resolve IContactService from
 * here and never import database code directly.
 */
let contactService: IContactService | null = null;

export function getContactService(): IContactService {
  if (!contactService) {
    const repository = new SqlContactRepository(getPool);
    contactService = new ContactService(repository);
  }

  return contactService;
}
