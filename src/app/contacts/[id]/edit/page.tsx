import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactEditScreen } from "@/components/screens/ContactEditScreen";
import { LoadingBlock } from "@/components/ui/Spinner";

export const metadata: Metadata = {
  title: "ویرایش مخاطب",
};

export default function EditContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingBlock label="در حال دریافت اطلاعات مخاطب..." />}>
      <EditContactContent params={params} />
    </Suspense>
  );
}

async function EditContactContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContactEditScreen key={id} contactId={id} />;
}
