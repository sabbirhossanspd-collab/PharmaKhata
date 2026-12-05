"use client";

import Link from "next/link";
import { CreditCard, Lock, LogOut, MessageCircle } from "lucide-react";
import { formatBanglaDate } from "@/lib/dates";
import { buildAdminWhatsAppUrl } from "@/lib/format";
import type { Shop } from "@/types/pharmacy";

interface SubscriptionLockScreenProps {
  shop: Shop;
  isExpired?: boolean;
  onSignOut: () => Promise<void>;
}

/**
 * Bilingual lock screen shown when shops.is_active is false or subscription_end has passed.
 * Routes directly to /payment for instant renewal submission.
 */
export function SubscriptionLockScreen({
  shop,
  isExpired = false,
  onSignOut,
}: SubscriptionLockScreenProps) {
  const isEn = shop.language === "en";
  const formattedEnd = shop.subscriptionEnd
    ? formatBanglaDate(shop.subscriptionEnd)
    : "";

  const headline = !shop.isActive
    ? isEn
      ? "Your subscription is currently suspended."
      : "আপনার সাবস্ক্রিপশন স্থগিত আছে। চালু করতে রিনিউ করুন"
    : isEn
      ? `Your subscription expired on ${shop.subscriptionEnd}.`
      : `আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়েছে (${formattedEnd})।`;

  const description = isEn
    ? "Submit your monthly or yearly renewal payment via bKash, Nagad, or UPI. Access unlocks right after verification."
    : "মাসিক বা বাৎসরিক প্যাকেজ রিনিউ করতে পেমেন্ট সম্পন্ন করে TrxID জমা দিন। অ্যাডমিন ভেরিফিকেশনের পরপরই সব তথ্য আবার সচল হবে।";

  const supportUrl = buildAdminWhatsAppUrl(
    `আসসালামু আলাইকুম, আমার ফার্মেসি "${shop.shopName}" (ID: ${shop.id.slice(0, 8)}) এর সাবস্ক্রিপশন পুনরায় চালু করতে চাই।`
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center bg-[#F8FAFC] px-5 py-10 sm:border-x sm:border-[#E2E8F0]">
      <div className="w-full rounded-2xl border border-red-200 bg-white p-6 text-center shadow-[0_6px_30px_-15px_rgba(220,38,38,0.18)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-red-600">
          <Lock className="h-6 w-6" strokeWidth={2} />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {shop.shopName}
        </p>

        <h1 className="mt-2 text-lg font-bold leading-snug text-slate-900">
          {headline}
        </h1>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {description}
        </p>

        {isExpired && shop.subscriptionEnd && (
          <p className="mt-2 inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700 tabular-nums">
            {isEn ? "Expired:" : "মেয়াদ শেষ:"} {shop.subscriptionEnd}
          </p>
        )}

        <Link
          href="/payment"
          className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <CreditCard className="h-4 w-4" strokeWidth={2.1} />
          <span>{isEn ? "Renew / Pay Now" : "রিনিউ / পেমেন্ট করুন"}</span>
        </Link>

        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-semibold text-[#059669] transition hover:bg-emerald-50"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2} />
          <span>
            {isEn
              ? "Contact Admin on WhatsApp"
              : "WhatsApp-এ অ্যাডমিনের সাথে যোগাযোগ করুন"}
          </span>
        </a>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="mt-2.5 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{isEn ? "Sign Out" : "লগআউট করুন"}</span>
        </button>
      </div>
    </div>
  );
}
