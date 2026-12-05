"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, LogOut, Star } from "lucide-react";
import { ReviewModal } from "@/components/landing/ReviewModal";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatDisplayDate } from "@/lib/dates";
import type {
  AppLanguage,
  CurrencySymbol,
  WhatsAppCountryCode,
} from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface ShopSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Bilingual shop settings modal allowing the owner to update Shop Name, Currency, Country Code, and Language.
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
  const [language, setLanguage] = useState<AppLanguage>(
    shop?.language ?? "bn"
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewToast, setReviewToast] = useState<string | null>(null);

  const isEn = language === "en";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!shopName.trim()) return;

    setSaving(true);
    setErrorMsg(null);
    const ok = await updateShopSettings({
      shopName: shopName.trim(),
      currencySymbol,
      countryCode,
      language,
    });
    setSaving(false);

    if (!ok) {
      setErrorMsg(
        isEn
          ? "Could not save settings. Check the error banner above."
          : "সেটিংস সংরক্ষণ করা যায়নি। উপরের ত্রুটি বার্তা দেখুন।"
      );
      return;
    }
    onClose();
  };

  return (
    <>
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title={isEn ? "Shop Settings" : "দোকানের সেটিংস"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {reviewToast && (
          <div
            role="status"
            className="animate-tab-enter flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-2.5 text-xs font-semibold text-[#059669]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{reviewToast}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            {isEn ? "Pharmacy Name *" : "ফার্মেসির নাম *"}
          </label>
          <input
            type="text"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder={isEn ? "e.g. Rahman Pharmacy" : "যেমন: রহমান ফার্মেসি"}
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            {isEn ? "App Language (ভাষা)" : "অ্যাপের ভাষা (Language)"}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: "bn", label: "বাংলা" },
                { value: "en", label: "English" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setLanguage(opt.value)}
                className={`h-10 rounded-xl border text-xs font-semibold transition ${
                  language === opt.value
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
            {isEn ? "Currency" : "কারেন্সি (মুদ্রা)"}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: "৳", label: isEn ? "৳ BDT (Taka)" : "৳ টাকা (BDT)" },
                { value: "₹", label: isEn ? "₹ INR (Rupee)" : "₹ রুপি (INR)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCurrencySymbol(opt.value)}
                className={`h-10 rounded-xl border text-xs font-semibold transition ${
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
            {isEn ? "WhatsApp Country Code" : "WhatsApp কান্ট্রি কোড"}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: "88", label: isEn ? "+88 Bangladesh" : "+88 বাংলাদেশ" },
                { value: "91", label: isEn ? "+91 India" : "+91 ভারত" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCountryCode(opt.value)}
                className={`h-10 rounded-xl border text-xs font-semibold tabular-nums transition ${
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
          {saving
            ? isEn
              ? "Saving..."
              : "সংরক্ষণ হচ্ছে..."
            : isEn
              ? "Save Settings"
              : "সেটিংস সংরক্ষণ করুন"}
        </button>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-600">
              {isEn ? "Subscription Expiry:" : "সাবস্ক্রিপশন মেয়াদ:"}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {shop?.subscriptionEnd
                ? formatDisplayDate(shop.subscriptionEnd, language)
                : "—"}
            </span>
          </div>
          <Link
            href="/payment"
            onClick={onClose}
            className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white text-xs font-semibold text-[#059669] transition hover:bg-emerald-50"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>{isEn ? "Renew / Pay Now" : "রিনিউ / পেমেন্ট করুন"}</span>
          </Link>
        </div>

        <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-[#FFFBEB] text-xs font-semibold text-[#D97706] transition hover:bg-amber-100/70"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            <span>
              {isEn ? "Leave a Review" : "রিভিউ দিন / Leave a Review"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              void signOut();
            }}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/60 text-xs font-semibold text-red-700 transition hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isEn ? "Sign Out" : "অ্যাকাউন্ট থেকে লগআউট"}</span>
          </button>
        </div>
      </form>
    </BottomSheetModal>

    <ReviewModal
      open={reviewOpen}
      onClose={() => setReviewOpen(false)}
      shopId={shop?.id}
      defaultShopName={shop?.shopName ?? ""}
      lang={language}
      onSubmitted={() => {
        setReviewToast(
          isEn
            ? "Thank you! Your review will be published after verification."
            : "ধন্যবাদ! যাচাই শেষে আপনার রিভিউ প্রকাশিত হবে"
        );
      }}
    />
    </>
  );
}
