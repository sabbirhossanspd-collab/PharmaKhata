import Link from "next/link";
import { Check, CreditCard } from "lucide-react";

const PILOT_ITEMS = [
  "আপনার দোকানের সব ওষুধ ও মেয়াদের তারিখ এন্ট্রি সেটআপ",
  "৩০ দিন ও ১৫ দিন আগের এক্সপায়ারি ও রিটার্ন ক্রেডিট অ্যালার্ট",
  "১-ক্লিক WhatsApp রোগী রিফিল ও বাকি খাতা রিমাইন্ডার",
  "শর্ট লিস্ট, সাপ্লায়ার বিল ও সরাসরি WhatsApp সাপোর্ট",
];

const STANDARD_ITEMS = [
  "আনলিমিটেড ওষুধ, জেনেরিক সার্চ ও ডেড স্টক ট্র্যাকিং",
  "আনলিমিটেড নিয়মিত রোগী, বাকি খাতা ও সাপ্লায়ার বিল",
  "দৈনিক শর্ট লিস্ট (Copy/WhatsApp) ও ক্যাশবুক CSV রিপোর্ট",
  "মোবাইল PWA ইনস্টল ও বাংলা / English বাইলিঙ্গুয়াল সাপোর্ট",
];

/**
 * Simple transparent Bangla pricing section linking directly to /register and /payment.
 */
export function PricingSection() {
  return (
    <section
      id="pricing"
      className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
            প্যাকেজ ও মূল্য • Pricing
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            সহজ ও স্বচ্ছ মাসিক ও বাৎসরিক প্যাকেজ
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            বাংলাদেশ (৳) ও ভারতের (₹) ফার্মেসির জন্য সাশ্রয়ী প্যাকেজ—কোনো লুকানো চার্জ নেই।
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Pilot Package */}
          <article className="relative flex flex-col justify-between rounded-2xl border-2 border-[#059669] bg-white p-6 shadow-[0_8px_30px_-15px_rgba(5,150,105,0.2)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  পাইলট প্যাকেজ (Pilot)
                </h3>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                  সবচেয়ে জনপ্রিয়
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                সম্পূর্ণ দোকান ডিজিটাল সেটআপ ও ব্যক্তিগত অনবোর্ডিং সহ
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 tabular-nums">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-slate-900">
                    ৳৫,০০০
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    এককালীন সেটআপ
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#059669]">
                  + ৳৫০০ / মাস (বা ৳৫,০০০ / বছর)
                </p>
              </div>

              <ul className="mt-5 space-y-2.5">
                {PILOT_ITEMS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2">
              <Link
                href="/register?plan=pilot"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                অ্যাকাউন্ট খুলুন (Start Pilot)
              </Link>
              <Link
                href="/payment"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-2 text-xs font-semibold text-[#059669] transition hover:bg-emerald-50"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>পেমেন্ট / রিনিউ করুন</span>
              </Link>
            </div>
          </article>

          {/* Standard Package */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  স্ট্যান্ডার্ড প্যাকেজ (Standard)
                </h3>
                <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  সেল্ফ-সার্ভিস
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                নিজেই দ্রুত অ্যাকাউন্ট খুলে দৈনিক ব্যবহারের জন্য উপযুক্ত
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 tabular-nums">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-slate-900">
                    ৳৫০০ / ₹৪৯৯
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    / মাস
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  অথবা বাৎসরিক ৳৫,০০০ / ₹৪,৯৯৯ (২ মাস ফ্রি!)
                </p>
              </div>

              <ul className="mt-5 space-y-2.5">
                {STANDARD_ITEMS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2">
              <Link
                href="/register?plan=standard"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
              >
                ফ্রি শুরু করুন (Register)
              </Link>
              <Link
                href="/payment"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <CreditCard className="h-3.5 w-3.5 text-[#059669]" />
                <span>সাবস্ক্রিপশন পেমেন্ট (/payment)</span>
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
