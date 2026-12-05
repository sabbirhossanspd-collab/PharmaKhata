"use client";

import { useState, type FormEvent } from "react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { mapShopRow } from "@/context/PharmacyContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Shop } from "@/types/pharmacy";

interface EditShopModalProps {
  shop: Shop;
  open: boolean;
  onClose: () => void;
  onUpdated: (shop: Shop) => void;
}

/**
 * Super Admin modal to edit shop_name, phone, currency_symbol, country_code, and subscription_end.
 */
export function EditShopModal({
  shop,
  open,
  onClose,
  onUpdated,
}: EditShopModalProps) {
  const [shopName, setShopName] = useState(shop.shopName);
  const [phone, setPhone] = useState(shop.phone ?? "");
  const [currencySymbol, setCurrencySymbol] = useState(shop.currencySymbol);
  const [countryCode, setCountryCode] = useState(shop.countryCode);
  const [subscriptionEnd, setSubscriptionEnd] = useState(shop.subscriptionEnd);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const cleanName = shopName.trim();
    const cleanCurrency = currencySymbol.trim();
    const cleanCode = countryCode.replace(/\D/g, "");

    if (!cleanName || !cleanCurrency || !cleanCode || !subscriptionEnd) {
      setErrorMsg("দয়া করে সব প্রয়োজনীয় ঘর পূরণ করুন।");
      return;
    }

    setSaving(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("shops")
        .update({
          shop_name: cleanName,
          phone: phone.trim() || null,
          currency_symbol: cleanCurrency,
          country_code: cleanCode,
          country: cleanCode === "91" ? "IN" : cleanCode.startsWith("88") ? "BD" : "OTHER",
          subscription_end: subscriptionEnd,
        })
        .eq("id", shop.id)
        .select("*")
        .single();

      if (error || !data) {
        setErrorMsg(error?.message || "দোকানের তথ্য আপডেট করা যায়নি।");
        return;
      }

      onUpdated(mapShopRow(data));
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "দোকানের তথ্য আপডেট করা যায়নি।"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheetModal open={open} onClose={onClose} title="ফার্মেসি এডিট করুন">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            দোকানের নাম *
          </label>
          <input
            type="text"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            মালিকের ফোন
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              কারেন্সি সিম্বল *
            </label>
            <div className="mb-1.5 flex gap-1.5">
              {["৳", "₹", "$"].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setCurrencySymbol(sym)}
                  className={`h-8 flex-1 rounded-lg border text-xs font-semibold transition ${
                    currencySymbol === sym
                      ? "border-[#059669] bg-emerald-50 text-[#059669]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              maxLength={8}
              value={currencySymbol}
              onChange={(e) => setCurrencySymbol(e.target.value)}
              placeholder="কাস্টম (যেমন ৳)"
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              কান্ট্রি কোড *
            </label>
            <div className="mb-1.5 flex gap-1.5">
              {["880", "91"].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCountryCode(code)}
                  className={`h-8 flex-1 rounded-lg border text-xs font-semibold tabular-nums transition ${
                    countryCode === code
                      ? "border-[#059669] bg-emerald-50 text-[#059669]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                  }`}
                >
                  +{code}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              maxLength={6}
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              placeholder="কাস্টম (যেমন 880)"
              className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            সাবস্ক্রিপশন মেয়াদ *
          </label>
          <input
            type="date"
            required
            value={subscriptionEnd}
            onChange={(e) => setSubscriptionEnd(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
        </button>
      </form>
    </BottomSheetModal>
  );
}
