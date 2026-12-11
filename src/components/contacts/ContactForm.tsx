"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  isValidEmail,
  isValidIranianPhone,
  normalizePhone,
} from "@/domain/validation";
import {
  contactsApi,
  ApiError,
  type ContactPayload,
} from "@/lib/http-client";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

const emptyValues: ContactPayload = {
  firstName: "",
  lastName: "",
  phoneNumber: "",
  alternativePhone: "",
  email: "",
  address: "",
  description: "",
};

interface ContactFormProps {
  mode: "create" | "edit";
  contactId?: number;
  defaultValues?: Partial<ContactPayload>;
}

export function ContactForm({
  mode,
  contactId,
  defaultValues,
}: ContactFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ContactPayload>({
    defaultValues: { ...emptyValues, ...defaultValues },
    mode: "onBlur",
  });

  const onSubmit = async (values: ContactPayload) => {
    setServerError(null);

    try {
      if (mode === "edit" && contactId) {
        await contactsApi.update(contactId, values);
        toast({
          title: "تغییرات ذخیره شد",
          description: "اطلاعات مخاطب با موفقیت به‌روزرسانی شد.",
        });
      } else {
        await contactsApi.create(values);
        toast({
          title: "مخاطب جدید ثبت شد",
          description: "اطلاعات با موفقیت در پایگاه داده ذخیره شد.",
        });
      }

      router.push("/contacts");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (message) {
              setError(field as keyof ContactPayload, {
                type: "server",
                message,
              });
            }
          }
        }
        setServerError(error.message);
        toast({
          title: "ثبت اطلاعات ناموفق بود",
          description: error.message,
          variant: "error",
        });
        return;
      }

      setServerError("خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.");
      toast({
        title: "خطای غیرمنتظره",
        description: "ارتباط با سرور برقرار نشد.",
        variant: "error",
      });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50/70 px-4 py-3 text-sm text-rose-700"
        >
          <Icon name="alert" className="mt-0.5 shrink-0" size="sm" />
          <p className="leading-6">{serverError}</p>
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <Icon name="id" size="sm" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-800">اطلاعات اصلی</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              نام و شماره تلفن الزامی هستند.
            </p>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Input
            label="نام"
            icon="users"
            required
            placeholder="مثلاً علی"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName", {
              validate: (value) =>
                value.trim().length > 0 || "نام الزامی است.",
              maxLength: {
                value: 100,
                message: "نام نمی‌تواند بیش از ۱۰۰ نویسه باشد.",
              },
            })}
          />

          <Input
            label="نام خانوادگی"
            icon="users"
            placeholder="مثلاً رضایی"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName", {
              maxLength: {
                value: 100,
                message: "نام خانوادگی نمی‌تواند بیش از ۱۰۰ نویسه باشد.",
              },
            })}
          />

          <Input
            label="شماره تلفن"
            icon="phone"
            required
            ltr
            inputMode="tel"
            placeholder="09123456789"
            autoComplete="tel"
            error={errors.phoneNumber?.message}
            {...register("phoneNumber", {
              validate: (value) => {
                if (!value.trim()) return "شماره تلفن الزامی است.";
                if (!isValidIranianPhone(normalizePhone(value))) {
                  return "شماره تلفن معتبر نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹";
                }
                return true;
              },
            })}
          />

          <Input
            label="تلفن جایگزین"
            icon="phone"
            ltr
            inputMode="tel"
            placeholder="02112345678"
            error={errors.alternativePhone?.message}
            {...register("alternativePhone", {
              validate: (value) => {
                if (!value.trim()) return true;
                const normalized = normalizePhone(value);
                if (!isValidIranianPhone(normalized)) {
                  return "شماره تلفن جایگزین معتبر نیست.";
                }
                if (normalized === normalizePhone(getValues("phoneNumber"))) {
                  return "شماره جایگزین نباید با شماره اصلی یکسان باشد.";
                }
                return true;
              },
            })}
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4">
          <span className="flex size-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
            <Icon name="mail" size="sm" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              اطلاعات تکمیلی
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              این بخش اختیاری است و به جست‌وجوی بهتر کمک می‌کند.
            </p>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Input
            label="ایمیل"
            icon="mail"
            ltr
            type="email"
            inputMode="email"
            placeholder="name@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email", {
              validate: (value) => {
                if (!value.trim()) return true;
                if (!isValidEmail(value.trim().toLowerCase())) {
                  return "قالب ایمیل معتبر نیست.";
                }
                if (value.trim().length > 200) {
                  return "ایمیل نمی‌تواند بیش از ۲۰۰ نویسه باشد.";
                }
                return true;
              },
            })}
          />

          <Input
            label="نشانی"
            icon="mapPin"
            placeholder="تهران، خیابان ولیعصر..."
            autoComplete="street-address"
            error={errors.address?.message}
            containerClassName="sm:col-span-1"
            {...register("address", {
              maxLength: {
                value: 500,
                message: "نشانی نمی‌تواند بیش از ۵۰۰ نویسه باشد.",
              },
            })}
          />

          <Textarea
            label="توضیحات"
            rows={4}
            placeholder="یادداشتی درباره این مخاطب..."
            error={errors.description?.message}
            containerClassName="sm:col-span-2"
            {...register("description", {
              maxLength: {
                value: 1000,
                message: "توضیحات نمی‌تواند بیش از ۱۰۰۰ نویسه باشد.",
              },
            })}
          />
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href="/contacts"
          className={buttonStyles("secondary", "md")}
        >
          انصراف
        </Link>
        <Button type="submit" loading={isSubmitting} size="lg">
          {!isSubmitting ? <Icon name="check" size="sm" /> : null}
          {mode === "edit" ? "ذخیره تغییرات" : "ثبت مخاطب"}
        </Button>
      </div>
    </form>
  );
}
