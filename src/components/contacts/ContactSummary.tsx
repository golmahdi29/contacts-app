import type { Contact } from "@/domain/contact";
import { formatPhone, getDisplayName, toPersianDigits } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ContactAvatar } from "./ContactAvatar";

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: IconName;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-3.5">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
        <Icon name={icon} size="sm" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium text-slate-400">{label}</dt>
        <dd className="mt-0.5 text-sm text-slate-700">{children}</dd>
      </div>
    </div>
  );
}

export function ContactSummary({ contact }: { contact: Contact }) {
  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-br from-[#0b2a26] via-[#0e3b35] to-emerald-900 px-5 py-6 text-white">
        <div className="flex items-center gap-4">
          <ContactAvatar
            firstName={contact.firstName}
            lastName={contact.lastName}
            size="lg"
            className="ring-2 ring-white/20"
          />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold">
              {getDisplayName(contact.firstName, contact.lastName)}
            </h2>
            <p className="mt-1 text-xs text-emerald-100/70">
              شناسه مخاطب: {toPersianDigits(contact.contactId)}
            </p>
          </div>
        </div>
        {contact.description ? (
          <p className="mt-4 rounded-xl bg-white/10 px-3 py-2.5 text-xs leading-5 text-emerald-50/90">
            {contact.description}
          </p>
        ) : null}
      </div>

      <dl className="divide-y divide-slate-100 px-5">
        <DetailRow icon="phone" label="شماره تلفن">
          <a
            href={`tel:${contact.phoneNumber}`}
            dir="ltr"
            className="block text-right font-medium text-slate-800 hover:text-emerald-700"
          >
            {formatPhone(contact.phoneNumber)}
          </a>
          {contact.alternativePhone ? (
            <a
              href={`tel:${contact.alternativePhone}`}
              dir="ltr"
              className="mt-1 block text-right text-xs text-slate-500 hover:text-emerald-700"
            >
              جایگزین: {formatPhone(contact.alternativePhone)}
            </a>
          ) : null}
        </DetailRow>

        <DetailRow icon="mail" label="ایمیل">
          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              dir="ltr"
              className="block truncate text-right text-sm hover:text-emerald-700"
            >
              {contact.email}
            </a>
          ) : (
            <span className="text-slate-400">ثبت نشده</span>
          )}
        </DetailRow>

        <DetailRow icon="mapPin" label="نشانی">
          {contact.address || (
            <span className="text-slate-400">ثبت نشده</span>
          )}
        </DetailRow>
      </dl>
    </Card>
  );
}
