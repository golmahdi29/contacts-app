import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactDeleteScreen } from "@/components/screens/ContactDeleteScreen";
import { LoadingBlock } from "@/components/ui/Spinner";

export const metadata: Metadata = {
  title: "حذف مخاطب",
};

export default function DeleteContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingBlock label="در حال دریافت اطلاعات مخاطب..." />}>
      <DeleteContactContent params={params} />
    </Suspense>
  );
}

async function DeleteContactContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ContactDeleteScreen key={id} contactId={id} />;
}
