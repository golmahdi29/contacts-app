"use client";

import Link from "next/link";
import { useCallback } from "react";
import type { Contact } from "@/domain/contact";
import {
  formatNumber,
  formatPhone,
  getDisplayName,
  toPersianDigits,
} from "@/lib/format";
import { contactsApi } from "@/lib/http-client";
import { useApiResource } from "@/lib/hooks/useApiResource";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { ContactAvatar } from "@/components/contacts/ContactAvatar";

function QuickAction({
  href,
  icon,
  title,
  description,
  tone,
}: {
  href: string;
  icon: IconName;
  title: string;
  description: string;
  tone: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 transition hover:border-emerald-200 hover:bg-emerald-50/40"
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}
      >
        <Icon name={icon} size="sm" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-slate-800">{title}</span>
        <span className="mt-0.5 block text-[11px] text-slate-400">
          {description}
        </span>
      </span>
      <Icon
        name="arrowLeft"
        size="sm"
        className="text-slate-300 transition group-hover:text-emerald-600"
      />
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-56 animate-pulse rounded-3xl bg-slate-200/70" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-slate-100 bg-white"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="h-80 animate-pulse rounded-2xl border border-slate-100 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-100 bg-white" />
      </div>
    </div>
  );
}

export function DashboardScreen() {
  const loadContacts = useCallback(
    (signal: AbortSignal) => contactsApi.list(signal),
    [],
  );
  const { data, loading, error, reload } = useApiResource(loadContacts);

  const contacts = data ?? [];
  const withEmail = contacts.filter((contact) => contact.email).length;
  const withAddress = contacts.filter((contact) => contact.address).length;
  const withAlternativePhone = contacts.filter(
    (contact) => contact.alternativePhone,
  ).length;
  const recent = contacts.slice(0, 5);
  const latest: Contact | undefined = contacts[0];

  return (
    <>
      <PageHeader
        eyebrow="نمای کلی"
        title="داشبورد"
        description="وضعیت دفترچه مخاطبین، آخرین افراد و دسترسی سریع به بخش‌های اصلی."
        actions={
          <>
            <Link
              href="/search"
              className={buttonStyles("secondary", "md")}
            >
              <Icon name="search" size="sm" />
              جست‌وجو
            </Link>
            <Link href="/contacts/new" className={buttonStyles("primary", "md")}>
              <Icon name="plus" size="sm" />
              افزودن مخاطب
            </Link>
          </>
        }
      />

      {loading ? <DashboardSkeleton /> : null}

      {!loading && error ? (
        <ErrorState
          title="داشبورد بارگذاری نشد"
          description={error.message}
          onRetry={reload}
        />
      ) : null}

      {!loading && !error ? (
        <div className="animate-fade-up space-y-6">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b2a26] via-[#0e3b35] to-emerald-800 p-6 text-white shadow-xl shadow-emerald-950/10 sm:p-8">
            <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-emerald-400/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-1/3 size-64 rounded-full bg-teal-300/10 blur-3xl" />

            <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-100">
                  <Icon name="sparkles" size="sm" />
                  دفترچه تلفن هوشمند شما
                </span>
                <h2 className="mt-4 max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">
                  همه ارتباطات مهم، یک‌جا و همیشه در دسترس.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-7 text-emerald-100/65">
                  مخاطبین را ثبت کنید، اطلاعات تماس را ویرایش کنید و با
                  جست‌وجوی سریع، هر شماره‌ای را در چند لحظه پیدا کنید.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    href="/contacts/new"
                    className={buttonStyles(
                      "primary",
                      "md",
                      "bg-white !text-emerald-900 shadow-none hover:bg-emerald-50",
                    )}
                  >
                    <Icon name="userPlus" size="sm" />
                    ثبت مخاطب جدید
                  </Link>
                  <Link
                    href="/contacts"
                    className={buttonStyles(
                      "secondary",
                      "md",
                      "border-white/15 bg-white/10 text-white hover:border-white/25 hover:bg-white/15",
                    )}
                  >
                    <Icon name="users" size="sm" />
                    مشاهده فهرست
                  </Link>
                </div>
              </div>

              {latest ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur">
                  <p className="text-[11px] text-emerald-100/55">
                    آخرین مخاطب ثبت‌شده
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <ContactAvatar
                      firstName={latest.firstName}
                      lastName={latest.lastName}
                      className="ring-white/20"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {getDisplayName(latest.firstName, latest.lastName)}
                      </p>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-right text-xs text-emerald-100/65"
                      >
                        {formatPhone(latest.phoneNumber)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="truncate text-[11px] text-emerald-100/55">
                      {latest.email ?? "بدون ایمیل"}
                    </span>
                    <Link
                      href={`/contacts/${latest.contactId}/edit`}
                      className="text-[11px] font-medium text-emerald-200 transition hover:text-white"
                    >
                      ویرایش
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-6 text-center">
                  <Icon
                    name="book"
                    size="lg"
                    className="mx-auto text-emerald-200/60"
                  />
                  <p className="mt-3 text-sm font-medium text-emerald-50">
                    هنوز مخاطبی ثبت نشده است
                  </p>
                  <p className="mt-1 text-[11px] text-emerald-100/50">
                    با ثبت اولین مخاطب شروع کنید.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="کل مخاطبین"
              value={formatNumber(contacts.length)}
              hint="ثبت‌شده در پایگاه داده"
              icon="users"
              tone="emerald"
            />
            <StatCard
              label="دارای ایمیل"
              value={formatNumber(withEmail)}
              hint="قابل ارسال ایمیل"
              icon="mail"
              tone="sky"
            />
            <StatCard
              label="دارای نشانی"
              value={formatNumber(withAddress)}
              hint="آدرس ثبت‌شده"
              icon="mapPin"
              tone="amber"
            />
            <StatCard
              label="شماره جایگزین"
              value={formatNumber(withAlternativePhone)}
              hint="راه ارتباطی دوم"
              icon="phone"
              tone="rose"
            />
          </section>

          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card className="overflow-hidden">
              <CardHeader>
                <div>
                  <h2 className="text-sm font-bold text-slate-800">
                    آخرین مخاطبین
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    پنج مخاطب اخیر بر اساس ترتیب ثبت
                  </p>
                </div>
                <Link
                  href="/contacts"
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 transition hover:text-emerald-800"
                >
                  مشاهده همه
                  <Icon name="arrowLeft" size="sm" />
                </Link>
              </CardHeader>

              {recent.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon="userPlus"
                    title="هنوز مخاطبی ثبت نشده"
                    description="اولین مخاطب خود را اضافه کنید تا اینجا نمایش داده شود."
                    action={
                      <Link
                        href="/contacts/new"
                        className={buttonStyles("primary", "md")}
                      >
                        <Icon name="plus" size="sm" />
                        افزودن مخاطب
                      </Link>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recent.map((contact) => (
                    <li key={contact.contactId}>
                      <Link
                        href={`/contacts/${contact.contactId}/edit`}
                        className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-emerald-50/40"
                      >
                        <ContactAvatar
                          firstName={contact.firstName}
                          lastName={contact.lastName}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {getDisplayName(contact.firstName, contact.lastName)}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {contact.email ?? contact.description ?? "بدون توضیح"}
                          </p>
                        </div>
                        <span
                          dir="ltr"
                          className="text-right text-xs font-medium text-slate-500"
                        >
                          {formatPhone(contact.phoneNumber)}
                        </span>
                        <Icon
                          name="chevronLeft"
                          size="sm"
                          className="text-slate-300"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">
                  دسترسی سریع
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">
                  میانبر
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <QuickAction
                  href="/contacts/new"
                  icon="userPlus"
                  title="افزودن مخاطب"
                  description="ثبت نام و شماره تماس جدید"
                  tone="bg-emerald-50 text-emerald-600"
                />
                <QuickAction
                  href="/search"
                  icon="search"
                  title="جست‌وجوی پیشرفته"
                  description="پیدا کردن سریع بین مخاطبین"
                  tone="bg-sky-50 text-sky-600"
                />
                <QuickAction
                  href="/contacts"
                  icon="users"
                  title="مدیریت مخاطبین"
                  description="ویرایش و حذف اطلاعات"
                  tone="bg-amber-50 text-amber-600"
                />
              </div>

              <div className="mt-4 flex gap-2.5 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                <Icon
                  name="info"
                  size="sm"
                  className="mt-0.5 shrink-0 text-amber-600"
                />
                <p className="text-[11px] leading-5 text-amber-800/80">
                  شماره تلفن هر مخاطب باید یکتا باشد؛ سامانه از ثبت شماره
                  تکراری جلوگیری می‌کند. تعداد کل مخاطبین:{" "}
                  <span className="font-bold">
                    {toPersianDigits(contacts.length)}
                  </span>
                </p>
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {!loading && !error && contacts.length === 0 ? (
        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={reload}
            className="mx-auto flex"
          >
            <Icon name="refresh" size="sm" />
            به‌روزرسانی داشبورد
          </Button>
        </div>
      ) : null}
    </>
  );
}
