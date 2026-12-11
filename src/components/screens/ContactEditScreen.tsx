"use client";

import Link from "next/link";
import { useCallback } from "react";
import { ApiError, contactsApi, type ContactPayload } from "@/lib/http-client";
import { useApiResource } from "@/lib/hooks/useApiResource";
import { getDisplayName } from "@/lib/format";
import { buttonStyles } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingBlock } from "@/components/ui/Spinner";
import { ContactForm } from "@/components/contacts/ContactForm";

function toFormValues(contact: {
  firstName: string;
  lastName: string | null;
  phoneNumber: string;
  alternativePhone: string | null;
  email: string | null;
  address: string | null;
  description: string | null;
}): ContactPayload {
  return {
    firstName: contact.firstName,
    lastName: contact.lastName ?? "",
    phoneNumber: contact.phoneNumber,
    alternativePhone: contact.alternativePhone ?? "",
    email: contact.email ?? "",
    address: contact.address ?? "",
    description: contact.description ?? "",
  };
}

export function ContactEditScreen({ contactId }: { contactId: string }) {
  const loadContact = useCallback(
    (signal: AbortSignal) => contactsApi.get(contactId, signal),
    [contactId],
  );
  const { data, loading, error, reload } = useApiResource(loadContact);

  const notFound = error?.status === 404;
  const title = data
    ? `ویرایش ${getDisplayName(data.firstName, data.lastName)}`
    : "ویرایش مخاطب";

  return (
    <>
      <PageHeader
        eyebrow="ویرایش"
        title={title}
        description={
          notFound
            ? "مخاطب موردنظر پیدا نشد."
            : "اطلاعات مخاطب را اصلاح کنید و تغییرات را ذخیره نمایید."
        }
        backHref="/contacts"
        backLabel="بازگشت به فهرست مخاطبین"
        actions={
          data ? (
            <Link
              href={`/contacts/${data.contactId}/delete`}
              className={buttonStyles("secondary", "md", "text-rose-600")}
            >
              <Icon name="trash" size="sm" />
              حذف مخاطب
            </Link>
          ) : undefined
        }
      />

      {loading ? <LoadingBlock label="در حال دریافت اطلاعات مخاطب..." /> : null}

      {!loading && error ? (
        notFound ? (
          <ErrorState
            title="مخاطب یافت نشد"
            description="ممکن است این مخاطب قبلاً حذف شده باشد."
            onRetry={reload}
          />
        ) : (
          <ErrorState
            title="دریافت اطلاعات ناموفق بود"
            description={
              error instanceof ApiError
                ? error.message
                : "ارتباط با سرور برقرار نشد."
            }
            onRetry={reload}
          />
        )
      ) : null}

      {!loading && !error && data ? (
        <div className="animate-fade-up">
          <ContactForm
            mode="edit"
            contactId={data.contactId}
            defaultValues={toFormValues(data)}
          />
        </div>
      ) : null}
    </>
  );
}
