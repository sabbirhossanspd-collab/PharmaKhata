"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CreditCard, Languages, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import {
  MONTHLY_FEATURES,
  PAYMENT_CONFIG,
  YEARLY_PLUS_FEATURES,
} from "@/lib/payments";
import type { AppLanguage } from "@/types/pharmacy";

/**
 * Bilingual EN/বাংলা pricing cards on the landing page with strikethrough anchor prices,
 * renewal clarity, and direct links to /register and /payment.
 */
export function PricingSection() {
  const [lang, setLang] = useState<AppLanguage>("bn");
  const isEn = lang === "en";
  const tier = PAYMENT_CONFIG.pricing.BDT;

  const monthlyPerYr = tier.monthly * 12;
  const yearlySavings = Math.max(0, monthlyPerYr - tier.yearly);
  const yearlyMonthlyEq = Math.round(tier.yearly / 12);
  const renewalMonthlyEq = Math.round(tier.yearlyRenewal / 12);

  return (
    <section
      id="pricing"
      className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
              {isEn ? "Simple Pricing" : "প্যাকেজ ও মূল্য"}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isEn
                ? "Transparent monthly & yearly plans"
                : "সহজ ও স্বচ্ছ মাসিক ও বাৎসরিক প্যাকেজ"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {isEn
                ? "Start free, pay via bKash / Nagad / UPI, and scale your pharmacy without hidden fees."
                : "৩০ দিনের ফ্রি ট্রায়াল—কোনো লুকানো চার্জ ছাড়াই আপনার ফার্মেসির জন্য সেরা প্ল্যান বেছে নিন।"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "bn" ? "en" : "bn"))}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Languages className="h-3.5 w-3.5 text-[#059669]" />
            <span>{isEn ? "বাংলায় দেখুন" : "View in English"}</span>
          </button>
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Monthly Plan */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {isEn ? "Monthly Plan" : "মাসিক প্ল্যান"}
                </h3>
                <span className="rounded-full border border-amber-200/80 bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-bold text-[#D97706]">
                  {isEn ? "50% OFF" : "৫০% ছাড়"}
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                {isEn
                  ? "Flexible month-to-month access with all core tools"
                  : "প্রতি মাসে সহজ রিনিউ ও ফার্মেসির সব মূল ফিচার"}
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-400 line-through">
                    {formatCurrency(tier.monthlyAnchor, tier.currency, lang)}
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight text-slate-900">
                    {formatCurrency(tier.monthly, tier.currency, lang)}
                  </span>
                  <span className="text-xs font-medium text-[#64748B]">
                    {isEn ? "/ month" : "/ মাস"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#64748B]">
                  {isEn
                    ? "Billed monthly • Also supports ₹399/mo in India"
                    : "প্রতি মাসে রিনিউ • ভারতেও ₹৩৯৯/মাসে ব্যবহারযোগ্য"}
                </p>
              </div>

              <ul className="mt-5 space-y-2.5">
                {MONTHLY_FEATURES[lang].map((item) => (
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
                href="/register?plan=monthly"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
              >
                {isEn ? "Start Monthly Plan" : "মাসিক প্ল্যান শুরু করুন"}
              </Link>
              <Link
                href="/payment"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <CreditCard className="h-3.5 w-3.5 text-[#059669]" />
                <span>{isEn ? "Renew / Pay Now" : "রিনিউ / পেমেন্ট করুন"}</span>
              </Link>
            </div>
          </article>

          {/* Yearly Plan (Highlighted Best Value) */}
          <article className="relative flex flex-col justify-between rounded-2xl border-2 border-[#059669] bg-white p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {isEn ? "Yearly Plan" : "বাৎসরিক প্ল্যান"}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                  <Sparkles className="h-3 w-3" />
                  <span>{isEn ? "Best Value" : "সেরা অফার"}</span>
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                {isEn
                  ? "Full-year protection + CSV backups, training & priority support"
                  : "সম্পূর্ণ বছরের সাপোর্ট, CSV ব্যাকআপ, সেটআপ ও স্টাফ ট্রেনিং সহ"}
              </p>

              <div className="mt-5 rounded-xl border border-emerald-200/80 bg-[#ECFDF5]/60 p-4 tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-400 line-through">
                    {formatCurrency(tier.yearlyAnchor, tier.currency, lang)}
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight text-[#059669]">
                    {formatCurrency(tier.yearly, tier.currency, lang)}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {isEn ? "/ 1st year" : "/ ১ম বছর"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#059669]">
                  {isEn
                    ? `Only ${formatCurrency(yearlyMonthlyEq, tier.currency, lang)}/mo • Save ${formatCurrency(yearlySavings, tier.currency, lang)}`
                    : `মাত্র ${formatCurrency(yearlyMonthlyEq, tier.currency, lang)}/মাস • ${formatCurrency(yearlySavings, tier.currency, lang)} সাশ্রয়`}
                </p>
                <div className="mt-2.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700">
                  {isEn
                    ? `Renews from 2nd year at only ${formatCurrency(tier.yearlyRenewal, tier.currency, lang)}/yr (${formatCurrency(renewalMonthlyEq, tier.currency, lang)}/mo)`
                    : `২য় বছর থেকে রিনিউ মাত্র ${formatCurrency(tier.yearlyRenewal, tier.currency, lang)}/বছর (${formatCurrency(renewalMonthlyEq, tier.currency, lang)}/মাস)`}
                </div>
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-wide text-[#059669]">
                {isEn
                  ? "Everything in Monthly PLUS:"
                  : "মাসিকের সব সুবিধা + অতিরিক্ত যা থাকছে:"}
              </p>

              <ul className="mt-2.5 space-y-2.5">
                {YEARLY_PLUS_FEATURES[lang].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-slate-900"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2">
              <Link
                href="/register?plan=yearly"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                {isEn
                  ? "Start Yearly Plan (Best Value)"
                  : "বাৎসরিক প্ল্যান শুরু করুন"}
              </Link>
              <Link
                href="/payment"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5]/60 px-4 py-2 text-xs font-semibold text-[#059669] transition hover:bg-[#ECFDF5]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>{isEn ? "Pay / Renew Yearly" : "পেমেন্ট / রিনিউ করুন"}</span>
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
