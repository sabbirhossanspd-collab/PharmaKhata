"use client";

import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { formatNumberLocale } from "@/lib/format";
import type { AppLanguage } from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface TrialWelcomeModalProps {
  open: boolean;
  onDismiss: () => void;
  daysRemaining: number;
  shopName: string;
  lang?: AppLanguage;
}

/**
 * Dismissible first-visit welcome drawer for 30-day free trial pharmacies.
 */
export function TrialWelcomeModal({
  open,
  onDismiss,
  daysRemaining,
  shopName,
  lang = "bn",
}: TrialWelcomeModalProps) {
  const isEn = lang === "en";
  const formattedDays = formatNumberLocale(daysRemaining, lang);

  return (
    <BottomSheetModal
      open={open}
      onClose={onDismiss}
      title={
        isEn
          ? "Welcome to Your 30-Day Free Trial!"
          : "৩০ দিনের ফ্রি ট্রায়ালে স্বাগতম!"
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-[#ECFDF5]/70 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#059669]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">{shopName}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] tabular-nums">
              {isEn
                ? `You have ${formattedDays} days of free full access to explore every PharmaKhata feature.`
                : `আপনার ফার্মেসির জন্য ${formattedDays} দিনের ফ্রি ট্রায়াল চালু হয়েছে। সব প্রিমিয়াম ফিচার এখন থেকেই ব্যবহার করতে পারবেন।`}
            </p>
          </div>
        </div>

        <ul className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-slate-700">
          {(isEn
            ? [
                "Expiry alerts (30/60/90d) & Supplier return credits",
                "Generic search, dead stock alerts & daily short list",
                "1-click WhatsApp patient refills & Baki reminders",
                "Daily cashbook, supplier bills & CSV backup",
              ]
            : [
                "এক্সপায়ারি অ্যালার্ট (৩০/৬০/৯০ দিন) ও রিটার্ন ক্রেডিট",
                "জেনেরিক সার্চ, ডেড স্টক অ্যালার্ট ও দৈনিক শর্ট লিস্ট",
                "১-ক্লিক WhatsApp রোগী রিফিল ও বাকি তাগাদা",
                "দৈনিক ক্যাশবুক, সাপ্লায়ার বিল ও CSV ব্যাকআপ",
              ]
          ).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            {isEn ? "Continue Free" : "ফ্রি চালিয়ে যান"}
          </button>

          <Link
            href="/payment"
            onClick={onDismiss}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <span>
              {isEn ? "View Plans & Payment" : "প্ল্যান ও পেমেন্ট দেখুন"}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[#059669]" />
          </Link>
        </div>
      </div>
    </BottomSheetModal>
  );
}
