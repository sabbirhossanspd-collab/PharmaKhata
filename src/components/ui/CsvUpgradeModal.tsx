"use client";

import Link from "next/link";
import { ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { getPlanAmount, YEARLY_PLUS_FEATURES } from "@/lib/payments";
import type { AppLanguage, CurrencySymbol } from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface CsvUpgradeModalProps {
  open: boolean;
  onClose: () => void;
  lang?: AppLanguage;
  currency?: CurrencySymbol;
}

/**
 * Clean upgrade bottom-sheet drawer displayed when a 'monthly' plan shop taps the locked CSV Export button.
 */
export function CsvUpgradeModal({
  open,
  onClose,
  lang = "bn",
  currency = "৳",
}: CsvUpgradeModalProps) {
  const isEn = lang === "en";
  const yearly = getPlanAmount("yearly", currency);

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title={
        isEn
          ? "Upgrade for CSV Export & Backups"
          : "CSV রিপোর্ট ও ব্যাকআপ আনলক করুন"
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-[#FFFBEB] p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#D97706]">
            <Lock className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              {isEn
                ? "CSV export is included in the Yearly Plan"
                : "CSV রিপোর্ট ও ব্যাকআপ বাৎসরিক প্ল্যানে অন্তর্ভুক্ত"}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
              {isEn
                ? "Your shop is currently on the Monthly plan. Upgrade to Yearly to download Excel/CSV inventory & cashbook reports anytime."
                : "আপনার দোকানটি বর্তমানে মাসিক প্ল্যানে রয়েছে। যেকোনো সময় ওষুধ ও ক্যাশবুক এক্সেল/CSV ব্যাকআপ ডাউনলোড করতে বাৎসরিক প্ল্যানে আপগ্রেড করুন।"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-[#ECFDF5]/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
              <Sparkles className="h-3 w-3" />
              {isEn ? "Best Value • Yearly Plan" : "সেরা অফার • বাৎসরিক প্ল্যান"}
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-xs font-medium text-slate-400 line-through">
              {formatCurrency(yearly.anchorAmount, yearly.currency, lang)}
            </span>
            <span className="text-2xl font-bold text-[#059669]">
              {formatCurrency(yearly.amount, yearly.currency, lang)}
            </span>
            <span className="text-xs text-slate-600">
              {isEn ? "/ 1st year" : "/ ১ম বছর"}
            </span>
          </div>

          <ul className="mt-3 space-y-1.5">
            {YEARLY_PLUS_FEATURES[lang].map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-2 text-xs font-medium text-slate-800"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <Link
          href="/payment"
          onClick={onClose}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
        >
          <span>
            {isEn
              ? "Upgrade to Yearly Plan"
              : "বাৎসরিক প্ল্যানে আপগ্রেড করুন"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </BottomSheetModal>
  );
}
