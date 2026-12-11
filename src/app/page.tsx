import type { Metadata } from "next";
import { DashboardScreen } from "@/components/screens/DashboardScreen";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default function DashboardPage() {
  return <DashboardScreen />;
}
