"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CreditCard, LogOut } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatBanglaDate } from "@/lib/dates";
import type { CurrencySymbol, WhatsAppCountryCode } from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface ShopSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Shop settings modal allowing the owner to update Shop Name, Currency, and WhatsApp Country Code.
 */
export function ShopSettingsModal({ open, onClose }: ShopSettingsModalProps) {
  const { shop, updateShopSettings, signOut } = usePharmacy();

  const [shopName, setShopName] = useState(shop?.shopName ?? "");
  const [currencySymbol, setCurrencySymbol] = useState<CurrencySymbol>(
    shop?.currencySymbol ?? "৳"
  );
  const [countryCode, setCountryCode] = useState<WhatsAppCountryCode>(
    shop?.countryCode ?? "88"
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!shopName.trim()) return;

    setSaving(true);
    setErrorMsg(null);
    const ok = await updateShopSettings({
      shopName: shopName.trim(),
      currencySymbol,
      countryCode,
    });
    setSaving(false);

    if (!ok) {
      setErrorMsg("সেটিংস সংরক্ষণ করা যায়নি। উপরের ত্রুটি বার্তা দেখুন।");
      return;
    }
    onClose();
  };

  return (
    <BottomSheetModal open={open} onClose={onClose} title="দোকানের সেটিংস">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            ফার্মেসির নাম *
          </label>
          <input
            type="text"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="যেমন: রহমান ফার্মেসি"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            কারেন্সি (মুদ্রা)
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: "৳", label: "৳ টাকা (BDT)" },
                { value: "₹", label: "₹ রুপি (INR)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCurrencySymbol(opt.value)}
                className={`h-11 rounded-xl border text-xs font-semibold transition ${
                  currencySymbol === opt.value
                    ? "border-[#059669] bg-emerald-50 text-[#059669]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            WhatsApp কান্ট্রি কোড
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: "88", label: "+88 বাংলাদেশ" },
                { value: "91", label: "+91 ভারত" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCountryCode(opt.value)}
                className={`h-11 rounded-xl border text-xs font-semibold tabular-nums transition ${
                  countryCode === opt.value
                    ? "border-[#059669] bg-emerald-50 text-[#059669]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সংরক্ষণ করুন"}
        </button>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-600">
              সাবস্ক্রিপশন মেয়াদ:
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {shop?.subscriptionEnd
                ? formatBanglaDate(shop.subscriptionEnd)
                : "—"}
            </span>
          </div>
          <Link
            href="/payment"
            onClick={onClose}
            className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-semibold text-[#059669] transition hover:bg-emerald-50"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>রিনিউ / পেমেন্ট করুন</span>
          </Link>
        </div>

        <div className="border-t border-[#E2E8F0] pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              void signOut();
            }}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/60 text-xs font-semibold text-red-700 transition hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>অ্যাকাউন্ট থেকে লগআউট</span>
          </button>
        </div>
      </form>
    </BottomSheetModal>
  );
}
