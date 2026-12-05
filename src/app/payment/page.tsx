import type { Metadata } from "next";
import { PaymentPortal } from "@/components/payment/PaymentPortal";

export const metadata: Metadata = {
  title: "সাবস্ক্রিপশন পেমেন্ট",
  description:
    "PharmaKhata মাসিক ও বাৎসরিক সাবস্ক্রিপশন রিনিউ ও ম্যানুয়াল পেমেন্ট ভেরিফিকেশন।",
};

export default function PaymentPage() {
  return <PaymentPortal />;
}
