import type { Metadata } from "next";
import { SearchScreen } from "@/components/screens/SearchScreen";

export const metadata: Metadata = {
  title: "جست‌وجوی مخاطبین",
};

export default function SearchPage() {
  return <SearchScreen />;
}
