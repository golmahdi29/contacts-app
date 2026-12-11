"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { Contact } from "@/domain/contact";
import { contactsApi, ApiError } from "@/lib/http-client";
import { useApiResource } from "@/lib/hooks/useApiResource";
import { formatNumber, getDisplayName } from "@/lib/format";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingBlock } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { ContactTable } from "@/components/contacts/ContactTable";

export function ContactsListScreen() {
  const toast = useToast();
  const loadContacts = useCallback(
    (signal: AbortSignal) => contactsApi.list(signal),
    [],
  );
  const { data, loading, error, reload } = useApiResource(loadContacts);
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const contacts = data ?? [];

  const handleDelete = async () => {
    if (!pendingDelete) return;

    setDeleting(true);
    try {
      await contactsApi.remove(pendingDelete.contactId);
      toast({
        title: "مخاطب حذف شد",
        description: `${getDisplayName(
          pendingDelete.firstName,
          pendingDelete.lastName,
        )} از دفترچه مخاطبین حذف شد.`,
      });
      setPendingDelete(null);
      reload();
    } catch (deleteError) {
      toast({
        title: "حذف ناموفق بود",
        description:
          deleteError instanceof ApiError
            ? deleteError.message
            : "ارتباط با سرور برقرار نشد.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="دفترچه مخاطبین"
        title="فهرست مخاطبین"
        description="همه مخاطبین ثبت‌شده را ببینید، ویرایش کنید یا حذف نمایید."
        actions={
          <>
            <Link href="/search" className={buttonStyles("secondary", "md")}>
              <Icon name="search" size="sm" />
              جست‌وجو
            </Link>
            <Link
              href="/contacts/new"
              className={buttonStyles("primary", "md")}
            >
              <Icon name="plus" size="sm" />
              افزودن مخاطب
            </Link>
          </>
        }
      />

      {loading ? <LoadingBlock label="در حال دریافت فهرست مخاطبین..." /> : null}

      {!loading && error ? (
        <ErrorState
          title="فهرست مخاطبین بارگذاری نشد"
          description={error.message}
          onRetry={reload}
        />
      ) : null}

      {!loading && !error && contacts.length === 0 ? (
        <EmptyState
          icon="userPlus"
          title="دفترچه مخاطبین خالی است"
          description="هنوز هیچ مخاطبی ثبت نشده است. اولین مخاطب خود را اضافه کنید."
          action={
            <Link href="/contacts/new" className={buttonStyles("primary", "md")}>
              <Icon name="plus" size="sm" />
              افزودن مخاطب
            </Link>
          }
        />
      ) : null}

      {!loading && !error && contacts.length > 0 ? (
        <div className="animate-fade-up space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              مجموعاً{" "}
              <span className="font-bold text-slate-700">
                {formatNumber(contacts.length)}
              </span>{" "}
              مخاطب ثبت شده است.
            </p>
            <Button variant="ghost" size="sm" onClick={reload}>
              <Icon name="refresh" size="sm" />
              به‌روزرسانی
            </Button>
          </div>

          <Card className="overflow-hidden">
            <ContactTable
              contacts={contacts}
              onRequestDelete={(contact) => setPendingDelete(contact)}
            />
          </Card>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="حذف مخاطب"
        description={
          pendingDelete
            ? `آیا از حذف «${getDisplayName(
                pendingDelete.firstName,
                pendingDelete.lastName,
              )}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : undefined
        }
        confirmText="بله، حذف شود"
        cancelText="انصراف"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </>
  );
}
