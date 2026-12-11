"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ApiError, contactsApi } from "@/lib/http-client";
import { useApiResource } from "@/lib/hooks/useApiResource";
import { getDisplayName } from "@/lib/format";
import { buttonStyles } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingBlock } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { ContactSummary } from "@/components/contacts/ContactSummary";

export function ContactDeleteScreen({ contactId }: { contactId: string }) {
  const router = useRouter();
  const toast = useToast();
  const loadContact = useCallback(
    (signal: AbortSignal) => contactsApi.get(contactId, signal),
    [contactId],
  );
  const { data, loading, error, reload } = useApiResource(loadContact);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const notFound = error?.status === 404;

  const handleDelete = async () => {
    if (!data) return;

    setDeleting(true);
    try {
      await contactsApi.remove(data.contactId);
      toast({
        title: "مخاطب حذف شد",
        description: `${getDisplayName(
          data.firstName,
          data.lastName,
        )} با موفقیت حذف شد.`,
      });
      router.push("/contacts");
    } catch (deleteError) {
      toast({
        title: "حذف ناموفق بود",
        description:
          deleteError instanceof ApiError
            ? deleteError.message
            : "ارتباط با سرور برقرار نشد.",
        variant: "error",
      });
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="حذف مخاطب"
        title={
          data
            ? `حذف ${getDisplayName(data.firstName, data.lastName)}`
            : "حذف مخاطب"
        }
        description="این عملیات قابل بازگشت نیست؛ لطفاً پیش از حذف، اطلاعات را بررسی کنید."
        backHref="/contacts"
        backLabel="بازگشت به فهرست مخاطبین"
        actions={
          <Link
            href="/contacts"
            className={buttonStyles("secondary", "md")}
          >
            <Icon name="arrowRight" size="sm" />
            انصراف
          </Link>
        }
      />

      {loading ? <LoadingBlock label="در حال دریافت اطلاعات مخاطب..." /> : null}

      {!loading && error ? (
        <ErrorState
          title={notFound ? "مخاطب یافت نشد" : "دریافت اطلاعات ناموفق بود"}
          description={
            notFound
              ? "ممکن است این مخاطب قبلاً حذف شده باشد."
              : error instanceof ApiError
                ? error.message
                : "ارتباط با سرور برقرار نشد."
          }
          onRetry={reload}
        />
      ) : null}

      {!loading && !error && data ? (
        <div className="animate-fade-up grid gap-5 lg:grid-cols-[1fr_360px]">
          <ContactSummary contact={data} />

          <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <Icon name="alert" />
            </div>
            <h2 className="mt-4 text-base font-bold text-rose-900">
              حذف دائمی مخاطب
            </h2>
            <p className="mt-2 text-sm leading-7 text-rose-800/75">
              با تأیید این عملیات، اطلاعات «
              {getDisplayName(data.firstName, data.lastName)}» به‌طور کامل از
              پایگاه داده حذف می‌شود و امکان بازیابی وجود ندارد.
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className={buttonStyles(
                "danger",
                "md",
                "mt-5 w-full",
              )}
            >
              <Icon name="trash" size="sm" />
              حذف مخاطب
            </button>
            <Link
              href={`/contacts/${data.contactId}/edit`}
              className={buttonStyles("secondary", "md", "mt-2 w-full")}
            >
              <Icon name="edit" size="sm" />
              ویرایش به‌جای حذف
            </Link>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen && Boolean(data)}
        title="تأیید حذف مخاطب"
        description={
          data
            ? `آیا از حذف «${getDisplayName(
                data.firstName,
                data.lastName,
              )}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : undefined
        }
        confirmText="بله، حذف شود"
        cancelText="انصراف"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setConfirmOpen(false);
        }}
      />
    </>
  );
}
