import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contacts/ContactForm";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "افزودن مخاطب",
};

export default function NewContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="ثبت جدید"
        title="افزودن مخاطب"
        description="اطلاعات مخاطب جدید را وارد کنید. فیلدهای ستاره‌دار الزامی هستند."
        backHref="/contacts"
        backLabel="بازگشت به فهرست مخاطبین"
        actions={
          <Link
            href="/contacts"
            className={buttonStyles("secondary", "md")}
          >
            <Icon name="users" size="sm" />
            مشاهده فهرست
          </Link>
        }
      />
      <ContactForm mode="create" />
    </>
  );
}
