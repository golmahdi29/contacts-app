import type { Contact, ContactFieldErrors } from "@/domain/contact";

export interface ContactPayload {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  alternativePhone: string;
  email: string;
  address: string;
  description: string;
}

interface ErrorResponse {
  error?: {
    code?: string;
    message?: string;
    fieldErrors?: ContactFieldErrors;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly fieldErrors?: ContactFieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  url: string,
  init?: RequestInit & { signal?: AbortSignal },
): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const body = (await response.json().catch(() => null)) as
    | { data?: T }
    | ErrorResponse
    | null;

  if (!response.ok) {
    const error = (body as ErrorResponse | null)?.error;
    throw new ApiError(
      error?.message ?? "خطایی در ارتباط با سرور رخ داد.",
      response.status,
      error?.code ?? "UNKNOWN_ERROR",
      error?.fieldErrors,
    );
  }

  return (body as { data: T }).data;
}

export const contactsApi = {
  list(signal?: AbortSignal) {
    return request<Contact[]>("/api/contacts", { signal });
  },

  get(contactId: number | string, signal?: AbortSignal) {
    return request<Contact>(`/api/contacts/${contactId}`, { signal });
  },

  create(payload: ContactPayload) {
    return request<Contact>("/api/contacts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(contactId: number | string, payload: ContactPayload) {
    return request<Contact>(`/api/contacts/${contactId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  remove(contactId: number | string) {
    return request<{ contactId: number }>(`/api/contacts/${contactId}`, {
      method: "DELETE",
    });
  },

  search(query: string, signal?: AbortSignal) {
    return request<Contact[]>(
      `/api/contacts/search?q=${encodeURIComponent(query)}`,
      { signal },
    );
  },
};
