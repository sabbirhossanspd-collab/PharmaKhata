"use client";

import { useState } from "react";
import { Bell, Settings } from "lucide-react";
import { PharmaKhataIcon } from "@/components/brand/PharmaKhataLogo";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatNumberLocale } from "@/lib/format";
import {
  getMedicineExpiryStatus,
  getPatientRefillStatus,
} from "@/lib/pharmacyStatus";
import { ShopSettingsModal } from "./ShopSettingsModal";

/**
 * Sticky mobile top header (Linear/Stripe style) with shop name, currency pill,
 * notification bell, instant EN|বাং language switcher, and settings gear.
 */
export function Header() {
  const [showNotice, setShowNotice] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);
  const {
    isHydrated,
    todayISO,
    shop,
    medicines,
    patients,
    updateShopSettings,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";

  const expiringCount = isHydrated
    ? medicines.filter(
        (m) => getMedicineExpiryStatus(m, todayISO, lang).daysLeft <= 30
      ).length
    : 0;

  const dueRefillsCount = isHydrated
    ? patients.filter(
        (p) => getPatientRefillStatus(p, todayISO, lang).isDueSoon
      ).length
    : 0;

  const hasAlerts = expiringCount > 0 || dueRefillsCount > 0;

  const handleToggleLanguage = async () => {
    if (!shop || switchingLang) return;
    setSwitchingLang(true);
    await updateShopSettings({
      shopName: shop.shopName,
      currencySymbol: shop.currencySymbol,
      countryCode: shop.countryCode,
      language: isEn ? "bn" : "en",
    });
    setSwitchingLang(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md">
        <div className="relative flex h-full items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <PharmaKhataIcon className="h-7 w-7 shrink-0" />
            <h1 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
              {shop?.shopName || (isEn ? "My Pharmacy" : "আমার ফার্মেসি")}
            </h1>
            <span className="inline-flex shrink-0 items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-semibold text-[#64748B] tabular-nums">
              {currency}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleToggleLanguage()}
              disabled={switchingLang || !shop}
              aria-label={isEn ? "Switch to Bangla" : "Switch to English"}
              className="inline-flex h-7 items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-[11px] font-semibold tracking-tight text-[#64748B] transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 active:scale-95 disabled:opacity-50"
            >
              <span className={isEn ? "text-[#059669]" : "text-slate-400"}>
                EN
              </span>
              <span className="mx-0.5 text-slate-300">|</span>
              <span className={!isEn ? "text-[#059669]" : "text-slate-400"}>
                বাং
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotice((prev) => !prev)}
              aria-label={isEn ? "Notifications" : "নোটিফিকেশন"}
              aria-expanded={showNotice}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-slate-100/80 hover:text-slate-900 active:scale-95"
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {hasAlerts && (
                <span
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#DC2626] ring-2 ring-white"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNotice(false);
                setSettingsOpen(true);
              }}
              aria-label={isEn ? "Shop Settings" : "দোকানের সেটিংস"}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-slate-100/80 hover:text-slate-900 active:scale-95"
            >
              <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>

          {showNotice && (
            <div
              role="status"
              className="animate-tab-enter absolute right-0 top-12 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12)]"
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {isEn ? "Today's Alerts" : "আজকের সতর্কতা"}
              </p>
              {hasAlerts ? (
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {expiringCount > 0 && (
                    <li className="flex items-center justify-between rounded-xl bg-[#FFFBEB] px-3 py-2 text-[#D97706]">
                      <span className="font-medium">
                        {isEn
                          ? "Expiring within 30d"
                          : "৩০ দিনে মেয়াদ শেষ হচ্ছে"}
                      </span>
                      <strong className="font-bold tabular-nums">
                        {formatNumberLocale(expiringCount, lang)}
                        {isEn ? "" : "টি"}
                      </strong>
                    </li>
                  )}
                  {dueRefillsCount > 0 && (
                    <li className="flex items-center justify-between rounded-xl bg-[#ECFDF5] px-3 py-2 text-[#059669]">
                      <span className="font-medium">
                        {isEn ? "Refill follow-ups due" : "রিফিল ফলো-আপ বাকি"}
                      </span>
                      <strong className="font-bold tabular-nums">
                        {formatNumberLocale(dueRefillsCount, lang)}
                        {isEn ? "" : "জন"}
                      </strong>
                    </li>
                  )}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {isEn
                    ? "No urgent alerts right now."
                    : "বর্তমানে কোনো জরুরি সতর্কতা নেই।"}
                </p>
              )}
            </div>
          )}
        </div>
      </header>

      {settingsOpen && (
        <ShopSettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
