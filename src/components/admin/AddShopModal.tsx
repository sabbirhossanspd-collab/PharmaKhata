"use client";

import { useState, type FormEvent } from "react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { addDaysISO, toLocalISODate } from "@/lib/dates";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CurrencySymbol, Shop } from "@/types/pharmacy";
import type { Database } from "@/types/database";

type ShopRow = Database["public"]["Tables"]["shops"]["Row"];

interface AddShopModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (shop: Shop) => void;
}

function mapAdminShopRow(row: ShopRow): Shop {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    ownerName: row.owner_name ?? undefined,
    phone: row.phone ?? undefined,
    currency: row.currency === "₹" ? "₹" : "৳",
    whatsappCountryCode: row.whatsapp_country_code === "91" ? "91" : "88",
    isActive: row.is_active,
    subscriptionEnd: row.subscription_end,
  };
}

/**
 * Super Admin modal to manually onboard a new pharmacy client via Edge Function (service_role).
 */
export function AddShopModal({ open, onClose, onCreated }: AddShopModalProps) {
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState<CurrencySymbol>("৳");
  const [subscriptionEnd, setSubscriptionEnd] = useState(() =>
    addDaysISO(toLocalISODate(new Date()), 30)
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.functions.invoke<{
        shop?: ShopRow;
        error?: string;
      }>("admin-onboard-shop", {
        body: {
          shopName: shopName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          currency: currency === "₹" ? "INR" : "BDT",
          subscriptionEnd,
        },
      });

      if (error) {
        setErrorMsg(error.message || "ফার্মেসি তৈরি করা যায়নি।");
        return;
      }

      if (!data?.shop) {
        setErrorMsg(data?.error || "অপ্রত্যাশিত ত্রুটি হয়েছে।");
        return;
      }

      onCreated(mapAdminShopRow(data.shop));
      setShopName("");
      setEmail("");
      setPassword("");
      setPhone("");
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "ফার্মেসি তৈরি করা যায়নি।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title="নতুন ফার্মেসি যোগ করুন"
    >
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
            placeholder="যেমন: মা ফার্মেসি"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            মালিকের ইমেইল *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@pharmacy.com"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              টেম্পোরারি পাসওয়ার্ড *
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="কমপক্ষে ৬ অক্ষর"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              মালিকের ফোন *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="mb-1 block text-xs font-medium text-slate-700">
              কারেন্সি *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(["৳", "₹"] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setCurrency(sym)}
                  className={`h-11 rounded-xl border text-sm font-semibold transition ${
                    currency === sym
                      ? "border-[#059669] bg-emerald-50 text-[#059669]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                  }`}
                >
                  {sym}
                </button>
              ))}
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
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? "তৈরি হচ্ছে..." : "ফার্মেসি তৈরি করুন"}
          </button>
        </div>
      </form>
    </BottomSheetModal>
  );
}
