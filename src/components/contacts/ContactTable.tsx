import Link from "next/link";
import type { Contact } from "@/domain/contact";
import { cn, formatPhone, getDisplayName } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { ContactAvatar } from "./ContactAvatar";

interface ContactTableProps {
  contacts: Contact[];
  onRequestDelete?: (contact: Contact) => void;
  className?: string;
}

function actionLinkClasses(variant: "neutral" | "danger" = "neutral") {
  return cn(
    "inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition",
    variant === "neutral"
      ? "hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
      : "hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600",
  );
}

export function ContactTable({
  contacts,
  onRequestDelete,
  className,
}: ContactTableProps) {
  return (
    <div className={cn("", className)}>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-right">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs text-slate-500">
              <th className="px-5 py-3 font-medium">مخاطب</th>
              <th className="px-5 py-3 font-medium">شماره تلفن</th>
              <th className="px-5 py-3 font-medium">ایمیل</th>
              <th className="px-5 py-3 font-medium">نشانی</th>
              <th className="px-5 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contacts.map((contact) => (
              <tr
                key={contact.contactId}
                className="group transition hover:bg-emerald-50/35"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ContactAvatar
                      firstName={contact.firstName}
                      lastName={contact.lastName}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {getDisplayName(contact.firstName, contact.lastName)}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {contact.description || `شناسه ${contact.contactId}`}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <a
                    href={`tel:${contact.phoneNumber}`}
                    dir="ltr"
                    className="block text-right text-sm font-medium text-slate-700 transition hover:text-emerald-700"
                  >
                    {formatPhone(contact.phoneNumber)}
                  </a>
                  {contact.alternativePhone ? (
                    <a
                      href={`tel:${contact.alternativePhone}`}
                      dir="ltr"
                      className="mt-1 block text-right text-[11px] text-slate-400 transition hover:text-emerald-700"
                    >
                      {formatPhone(contact.alternativePhone)}
                    </a>
                  ) : null}
                </td>
                <td className="max-w-56 px-5 py-4">
                  {contact.email ? (
                    <a
                      href={`mailto:${contact.email}`}
                      dir="ltr"
                      className="block truncate text-right text-xs text-slate-500 transition hover:text-emerald-700"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-300">ثبت نشده</span>
                  )}
                </td>
                <td className="max-w-56 px-5 py-4">
                  <p className="truncate text-xs text-slate-500">
                    {contact.address || (
                      <span className="text-slate-300">ثبت نشده</span>
                    )}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/contacts/${contact.contactId}/edit`}
                      aria-label={`ویرایش ${getDisplayName(contact.firstName, contact.lastName)}`}
                      title="ویرایش"
                      className={actionLinkClasses()}
                    >
                      <Icon name="edit" size="sm" />
                    </Link>
                    {onRequestDelete ? (
                      <button
                        type="button"
                        onClick={() => onRequestDelete(contact)}
                        aria-label={`حذف ${getDisplayName(contact.firstName, contact.lastName)}`}
                        title="حذف"
                        className={actionLinkClasses("danger")}
                      >
                        <Icon name="trash" size="sm" />
                      </button>
                    ) : (
                      <Link
                        href={`/contacts/${contact.contactId}/delete`}
                        aria-label={`حذف ${getDisplayName(contact.firstName, contact.lastName)}`}
                        title="حذف"
                        className={actionLinkClasses("danger")}
                      >
                        <Icon name="trash" size="sm" />
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 p-3 md:hidden">
        {contacts.map((contact) => (
          <li
            key={contact.contactId}
            className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <ContactAvatar
                firstName={contact.firstName}
                lastName={contact.lastName}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-800">
                  {getDisplayName(contact.firstName, contact.lastName)}
                </p>
                <a
                  href={`tel:${contact.phoneNumber}`}
                  dir="ltr"
                  className="mt-1 block text-right text-xs font-medium text-emerald-700"
                >
                  {formatPhone(contact.phoneNumber)}
                </a>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  href={`/contacts/${contact.contactId}/edit`}
                  aria-label="ویرایش مخاطب"
                  className={actionLinkClasses()}
                >
                  <Icon name="edit" size="sm" />
                </Link>
                {onRequestDelete ? (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(contact)}
                    aria-label="حذف مخاطب"
                    className={actionLinkClasses("danger")}
                  >
                    <Icon name="trash" size="sm" />
                  </button>
                ) : (
                  <Link
                    href={`/contacts/${contact.contactId}/delete`}
                    aria-label="حذف مخاطب"
                    className={actionLinkClasses("danger")}
                  >
                    <Icon name="trash" size="sm" />
                  </Link>
                )}
              </div>
            </div>

            <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
              {contact.email ? (
                <div className="flex items-center gap-2">
                  <Icon name="mail" size="sm" className="text-slate-400" />
                  <a href={`mailto:${contact.email}`} dir="ltr" className="truncate">
                    {contact.email}
                  </a>
                </div>
              ) : null}
              {contact.address ? (
                <div className="flex items-center gap-2">
                  <Icon name="mapPin" size="sm" className="text-slate-400" />
                  <span className="truncate">{contact.address}</span>
                </div>
              ) : null}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
