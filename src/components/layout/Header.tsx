"use client";

import { useState } from "react";
import { Bell, RotateCcw } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatNumberBN } from "@/lib/format";
import {
  getMedicineExpiryStatus,
  getPatientRefillStatus,
} from "@/lib/pharmacyStatus";

/**
 * Sticky mobile top header displaying pharmacy name, online status, live alert summary, and subtle demo reset.
 */
export function Header() {
  const [showNotice, setShowNotice] = useState(false);
  const { isHydrated, todayISO, medicines, patients, resetDemoData } =
    usePharmacy();

  const expiringCount = isHydrated
    ? medicines.filter(
        (m) => getMedicineExpiryStatus(m, todayISO).daysLeft <= 30
      ).length
    : 0;

  const dueRefillsCount = isHydrated
    ? patients.filter(
        (p) => getPatientRefillStatus(p, todayISO).isDueSoon
      ).length
    : 0;

  const hasAlerts = expiringCount > 0 || dueRefillsCount > 0;

  const handleResetDemo = () => {
    resetDemoData();
    setShowNotice(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-md">
      <div className="relative flex h-14 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[17px] font-semibold tracking-tight text-slate-900">
            রহমান ফার্মেসি
          </h1>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-[#059669]"
            aria-label="অবস্থা: অনলাইন"
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#059669] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#059669]" />
            </span>
            <span>অনলাইন</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowNotice((prev) => !prev)}
          aria-label="নোটিফিকেশন"
          aria-expanded={showNotice}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-slate-600 transition-colors hover:border-[#E2E8F0] hover:bg-[#F8FAFC] hover:text-slate-900 active:scale-95"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />
          {hasAlerts && (
            <span
              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white"
              aria-hidden="true"
            />
          )}
        </button>

        {showNotice && (
          <div
            role="status"
            className="animate-tab-enter absolute right-0 top-12 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-lg shadow-slate-900/5"
          >
            <p className="text-xs font-semibold text-slate-900">
              আজকের সতর্কতা
            </p>
            {hasAlerts ? (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {expiringCount > 0 && (
                  <li className="flex items-center justify-between rounded-lg bg-amber-50/70 px-2.5 py-1.5 text-amber-800">
                    <span>৩০ দিনে মেয়াদ শেষ হচ্ছে</span>
                    <strong className="font-semibold tabular-nums">
                      {formatNumberBN(expiringCount)}টি
                    </strong>
                  </li>
                )}
                {dueRefillsCount > 0 && (
                  <li className="flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[#059669]">
                    <span>রিফিল ফলো-আপ বাকি</span>
                    <strong className="font-semibold tabular-nums">
                      {formatNumberBN(dueRefillsCount)}জন
                    </strong>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                বর্তমানে কোনো জরুরি সতর্কতা নেই।
              </p>
            )}

            <div className="mt-3 border-t border-[#E2E8F0] pt-2.5">
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                <span>রিসেট ডেমো</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
