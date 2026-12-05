"use client";

import { Lock, LogOut, MessageCircle } from "lucide-react";
import { buildAdminWhatsAppUrl } from "@/lib/format";
import type { Shop } from "@/types/pharmacy";

interface SubscriptionLockScreenProps {
  shop: Shop;
  onSignOut: () => Promise<void>;
}

/**
 * Clean Bangla lock screen displayed when shops.is_active is false.
 */
export function SubscriptionLockScreen({
  shop,
  onSignOut,
}: SubscriptionLockScreenProps) {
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
          আপনার সাবস্ক্রিপশন স্থগিত আছে। চালু করতে অ্যাডমিনের সাথে যোগাযোগ করুন
        </h1>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          সাবস্ক্রিপশন নবায়ন সম্পন্ন হলেই আপনার সব ওষুধ, রোগী ও হিসাবের তথ্য আবার সচল হয়ে যাবে।
        </p>

        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
          <span>WhatsApp-এ অ্যাডমিনের সাথে যোগাযোগ করুন</span>
        </a>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>লগআউট করুন</span>
        </button>
      </div>
    </div>
  );
}
