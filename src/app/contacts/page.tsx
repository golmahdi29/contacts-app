import type { Metadata } from "next";
import { ContactsListScreen } from "@/components/screens/ContactsListScreen";

export const metadata: Metadata = {
  title: "فهرست مخاطبین",
};

export default function ContactsPage() {
  return <ContactsListScreen />;
}
