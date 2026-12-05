"use client";

import { useState } from "react";
import {
  Building2,
  CalendarClock,
  ClipboardList,
  Languages,
  MessageCircle,
  SearchCheck,
  Wallet,
} from "lucide-react";

type LandingLang = "bn" | "en";

interface FeatureItem {
  number: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  badgeBn: string;
  badgeEn: string;
  badgeTone: string;
  iconBg: string;
  Icon: typeof CalendarClock;
}

const FEATURES: FeatureItem[] = [
  {
    number: "01",
    titleBn: "মেয়াদ ও রিটার্ন ট্র্যাকার",
    titleEn: "Expiry Alert & Supplier Return Tracker",
    descBn:
      "৩০ ও ১৫ দিন আগেই রঙিন এক্সপায়ারি অ্যালার্ট পান এবং কোম্পানির প্রতিনিধিকে ফেরত দেওয়া ওষুধের পাওনা ক্রেডিট ট্র্যাক করুন।",
    descEn:
      "Get 30-day & 15-day color-coded expiry alerts before stock spoils, and track pending credits for stock returned to reps.",
    badgeBn: "লস সুরক্ষা",
    badgeEn: "Loss Control",
    badgeTone: "border-amber-200 bg-amber-50 text-amber-700",
    iconBg: "bg-red-50 text-red-600 border-red-100",
    Icon: CalendarClock,
  },
  {
    number: "02",
    titleBn: "রোগীর রিফিল ও বাকি রিমাইন্ডার",
    titleEn: "1-Click WhatsApp Refill & Baki/Due Reminder",
    descBn:
      "নিয়মিত রোগীদের ওষুধ রিফিল মেসেজ এবং কাস্টমার বাকি খাতার (আংশিক পেমেন্টসহ) নম্র তাগাদা পাঠান ১-ক্লিকে WhatsApp-এ।",
    descEn:
      "Send 1-click WhatsApp refill follow-ups to chronic patients and polite due reminders from your customer credit ledger.",
    badgeBn: "বেশি বিক্রি ও আদায়",
    badgeEn: "Sales & Recovery",
    badgeTone: "border-emerald-200 bg-emerald-50 text-[#059669]",
    iconBg: "bg-emerald-50 text-[#059669] border-emerald-100",
    Icon: MessageCircle,
  },
  {
    number: "03",
    titleBn: "প্রতিদিনের শর্ট লিস্ট",
    titleEn: "Daily Short List / Demand Log",
    descBn:
      "ফুরিয়ে যাওয়া ওষুধ কাস্টমার চাইলে ১-ট্যাপে লিখে রাখুন, +1 দিয়ে চাহিদা গুনুন এবং WhatsApp বা Copy করে সাপ্লায়ারকে অর্ডার দিন।",
    descEn:
      "Log out-of-stock customer requests in 1 tap, increment repeat demand (+1), and share pending orders via WhatsApp or Copy.",
    badgeBn: "শূন্য মিসড সেল",
    badgeEn: "Demand Log",
    badgeTone: "border-emerald-200 bg-emerald-50 text-[#059669]",
    iconBg: "bg-emerald-50 text-[#059669] border-emerald-100",
    Icon: ClipboardList,
  },
  {
    number: "04",
    titleBn: "সাপ্লায়ার বিল ও পেমেন্ট",
    titleEn: "Supplier / MR Bill Tracker",
    descBn:
      "ডিস্ট্রিবিউটর ও এমআর চালানের মোট বিল, পরিশোধের তারিখ, আংশিক পেমেন্ট এবং মোট বকেয়া পরিষ্কারভাবে হিসাব রাখুন।",
    descEn:
      "Track distributor & MR invoices, due dates, partial payments, and total pending supplier payables in one place.",
    badgeBn: "সাপ্লায়ার হিসাব",
    badgeEn: "Payables",
    badgeTone: "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600",
    iconBg: "bg-slate-100 text-slate-700 border-slate-200",
    Icon: Building2,
  },
  {
    number: "05",
    titleBn: "জেনেরিক সার্চ ও ডেড স্টক",
    titleEn: "Generic Search & Dead Stock Alert",
    descBn:
      "ব্র্যান্ড বা জেনেরিক নাম দিয়ে দ্রুত অল্টারনেটিভ ওষুধ খুঁজুন এবং ৬০+ দিন অবিক্রিত 'ডেড স্টক' চিহ্নিত করে ক্যাশ বাঁচান।",
    descEn:
      "Search instantly by brand or generic name to suggest substitutes, and flag 60+ day unsold dead stock automatically.",
    badgeBn: "স্মার্ট স্টক",
    badgeEn: "Smart Stock",
    badgeTone: "border-amber-200 bg-amber-50 text-amber-800",
    iconBg: "bg-amber-50 text-amber-700 border-amber-100",
    Icon: SearchCheck,
  },
  {
    number: "06",
    titleBn: "দৈনিক ক্যাশবুক",
    titleEn: "Simple Daily Cashbook",
    descBn:
      "প্রতিদিনের মোট বিক্রি, দোকান খরচ, বাকি ও হাতে থাকা নিট ক্যাশ (৳/₹) হিসাব রাখুন মাত্র ৩০ সেকেন্ডে, CSV রিপোর্টসহ।",
    descEn:
      "Log daily sales, expenses, credit, and net cash (৳/₹) in 30 seconds with monthly summaries and CSV export.",
    badgeBn: "স্বচ্ছ হিসাব",
    badgeEn: "Clean Accounts",
    badgeTone: "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600",
    iconBg: "bg-emerald-50 text-[#059669] border-emerald-100",
    Icon: Wallet,
  },
];

/**
 * Bilingual 6-module showcase highlighting all core and high-ROI PharmaKhata features.
 */
export function FeaturesSection() {
  const [lang, setLang] = useState<LandingLang>("bn");
  const isEn = lang === "en";

  return (
    <section id="features" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
              {isEn ? "Complete Pharmacy Toolkit" : "মূল সুবিধাসমূহ"}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isEn
                ? "6 practical modules built for daily pharmacy profits"
                : "ফার্মেসি পরিচালনার ৬টি সবচেয়ে জরুরি মডিউল, এক অ্যাপেই"}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {isEn
                ? "Run inventory, expiry returns, short lists, baki ledger, supplier bills, and cashbook smoothly from your phone."
                : "ভারী কম্পিউটার সফটওয়্যার বা জটিল ট্রেনিং ছাড়াই আপনার হাতের ফোনেই সম্পূর্ণ ফার্মেসি নিয়ন্ত্রণ করুন।"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "bn" ? "en" : "bn"))}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:self-auto"
          >
            <Languages className="h-3.5 w-3.5 text-[#059669]" />
            <span>{isEn ? "বাংলায় দেখুন" : "View in English"}</span>
          </button>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.Icon;
            return (
              <article
                key={feature.number}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/50 p-6 transition hover:border-slate-300 hover:bg-white hover:shadow-[0_4px_20px_-10px_rgba(15,23,42,0.08)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feature.iconBg}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${feature.badgeTone}`}
                    >
                      {isEn ? feature.badgeEn : feature.badgeBn}
                    </span>
                  </div>

                  <h3 className="mt-5 text-[17px] font-semibold leading-snug text-slate-900">
                    {isEn ? feature.titleEn : feature.titleBn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {isEn ? feature.descEn : feature.descBn}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E2E8F0] pt-3 text-xs font-medium text-slate-400 tabular-nums">
                  {isEn ? `Module ${feature.number}` : `মডিউল ${feature.number}`}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
