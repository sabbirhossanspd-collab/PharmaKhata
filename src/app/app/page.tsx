import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "ফার্মেসি অ্যাপ",
};

export default function PharmacyAppPage() {
  return <AppShell />;
}
