"use client";

import {
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  PackageMinus,
  Pill,
  Users,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatDisplayDate } from "@/lib/dates";
import {
  buildWhatsAppRefillUrl,
  formatCurrency,
  formatNumberLocale,
} from "@/lib/format";
import {
  getMedicineExpiryStatus,
  getPatientRefillStatus,
} from "@/lib/pharmacyStatus";
import type { TabId } from "@/types/navigation";

interface HomeViewProps {
  onNavigateTab: (tab: TabId) => void;
}

/**
 * High-whitespace Linear/Apple-inspired Home Dashboard with 2x2 KPI bento grid
 * and a unified "Action Needed Today" feed for near-expiry medicines and patient refills.
 */
export function HomeView({ onNavigateTab }: HomeViewProps) {
  const { isHydrated, todayISO, shop, medicines, patients, cashbook } =
    usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";
  const shopName = shop?.shopName ?? (isEn ? "My Pharmacy" : "আমার ফার্মেসি");
  const countryCode = shop?.countryCode ?? "88";

  if (!isHydrated) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-5 w-36 animate-pulse rounded-md bg-slate-200/80" />
            <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-100" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-4"
            />
          ))}
        </div>
        <div className="h-52 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  const medicinesWithStatus = medicines
    .map((med) => ({
      med,
      expiry: getMedicineExpiryStatus(med, todayISO, lang),
    }))
    .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);

  const expiringItems = medicinesWithStatus.filter(
    (item) => item.expiry.daysLeft <= 30
  );
  const hasCriticalExpiry = expiringItems.some(
    (item) => item.expiry.daysLeft <= 15
  );
  const lowStockCount = medicines.filter((med) => med.stock <= 10).length;

  const duePatients = patients
    .map((patient) => ({
      patient,
      refill: getPatientRefillStatus(patient, todayISO, lang),
    }))
    .filter((item) => item.refill.isDueSoon)
    .sort((a, b) => a.refill.daysUntilRefill - b.refill.daysUntilRefill);

  const todaySales = cashbook
    .filter((entry) => entry.date === todayISO)
    .reduce((sum, entry) => sum + entry.sales, 0);

  const actionExpiryList = expiringItems.slice(0, 3);
  const actionRefillList = duePatients.slice(0, 4);
  const hasActionsToday =
    actionExpiryList.length > 0 || actionRefillList.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-0.5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Today's Overview" : "আজকের কার্যক্রম"}
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
            {formatDisplayDate(todayISO, lang)}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
          <span>{isEn ? "Live Sync" : "লাইভ সিঙ্ক"}</span>
        </span>
      </div>

      {/* 2x2 Bento KPI Grid */}
      <section
        aria-label={isEn ? "Today's KPI Summary" : "আজকের সারসংক্ষেপ"}
        className="grid grid-cols-2 gap-3"
      >
        <button
          type="button"
          onClick={() => onNavigateTab("medicines")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left transition-colors hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                hasCriticalExpiry
                  ? "bg-[#FEF2F2] text-[#DC2626]"
                  : "bg-[#FFFBEB] text-[#D97706]"
              }`}
            >
              <CalendarClock className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                hasCriticalExpiry ? "text-[#DC2626]" : "text-[#D97706]"
              }`}
            >
              {isEn ? "30d" : "৩০ দিনে"}
            </span>
          </div>
          <div className="mt-3.5">
            <p
              className={`text-2xl font-bold tracking-tight tabular-nums ${
                hasCriticalExpiry ? "text-[#DC2626]" : "text-slate-900"
              }`}
            >
              {formatNumberLocale(expiringItems.length, lang)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#64748B]">
              {isEn ? "Expiring Soon" : "মেয়াদ শেষ হচ্ছে"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("medicines")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left transition-colors hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
              <PackageMinus className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[11px] font-medium text-[#D97706] tabular-nums">
              {isEn ? "≤ 10" : "≤ ১০ পিস"}
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatNumberLocale(lowStockCount, lang)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#64748B]">
              {isEn ? "Low Stock" : "কম স্টক"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("patients")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left transition-colors hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
              <Users className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[11px] font-medium text-[#059669] tabular-nums">
              {isEn ? "3d window" : "৩ দিনে"}
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
              {formatNumberLocale(duePatients.length, lang)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#64748B]">
              {isEn ? "Due Refills" : "আজকের রিফিল"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("accounts")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left transition-colors hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
              <Banknote className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[11px] font-medium text-[#64748B]">
              {isEn ? "Today" : "আজ"}
            </span>
          </div>
          <div className="mt-3.5">
            <p className="truncate text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(todaySales, currency, lang)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#64748B]">
              {isEn ? "Today's Sales" : "আজকের বিক্রি"}
            </p>
          </div>
        </button>
      </section>

      {/* Compact Action Needed Today List */}
      <section
        aria-label={isEn ? "Action Needed Today" : "আজকের জরুরি কাজ"}
        className="space-y-3"
      >
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
            {isEn ? "Action Needed Today" : "আজকের জরুরি কাজ"}
          </h3>
          <span className="text-xs font-medium text-[#64748B] tabular-nums">
            {formatNumberLocale(
              actionExpiryList.length + actionRefillList.length,
              lang
            )}{" "}
            {isEn ? "items" : "টি কাজ"}
          </span>
        </div>

        {!hasActionsToday ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              {medicines.length === 0 && patients.length === 0
                ? isEn
                  ? "Ready to set up your shop"
                  : "আপনার ফার্মেসি শুরু করতে প্রস্তুত"
                : isEn
                  ? "All caught up for today"
                  : "আজকের সব জরুরি কাজ সম্পন্ন"}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {medicines.length === 0 && patients.length === 0
                ? isEn
                  ? "Add your first medicine or regular patient to track alerts automatically."
                  : "ওষুধ বা নিয়মিত রোগী যোগ করলে অ্যালার্ট এখানে স্বয়ংক্রিয়ভাবে দেখাবে।"
                : isEn
                  ? "No medicines expiring in 30 days and no refills due right now."
                  : "আগামী ৩০ দিনে কোনো মেয়াদোত্তীর্ণ ঝুঁকি বা রিফিল বাকি নেই।"}
            </p>
            {medicines.length === 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab("medicines")}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#059669] px-4 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                <Pill className="h-3.5 w-3.5" />
                <span>{isEn ? "Add First Medicine" : "প্রথম ওষুধ যোগ করুন"}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Due Patient Refills */}
            {actionRefillList.map(({ patient, refill }) => (
              <div
                key={`refill-${patient.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 transition-colors hover:border-slate-300"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-slate-900">
                      {patient.name}
                    </p>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${refill.badgeClass}`}
                    >
                      {refill.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#64748B] tabular-nums">
                    {isEn ? "Refill:" : "রিফিল:"} {patient.medicineName} •{" "}
                    {patient.phone}
                  </p>
                </div>

                <a
                  href={buildWhatsAppRefillUrl(
                    patient.name,
                    patient.phone,
                    patient.medicineName,
                    shopName,
                    countryCode,
                    lang
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{isEn ? "Remind" : "মেসেজ"}</span>
                </a>
              </div>
            ))}

            {/* Near-Expiry Medicines */}
            {actionExpiryList.map(({ med, expiry }) => (
              <div
                key={`exp-${med.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 transition-colors hover:border-slate-300"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-slate-900">
                      {med.name}
                    </p>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${expiry.badgeClass}`}
                    >
                      {expiry.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#64748B] tabular-nums">
                    {formatNumberLocale(med.stock, lang)}{" "}
                    {isEn ? "pcs left" : "পিস বাকি"} •{" "}
                    {formatDisplayDate(med.expiryDate, lang)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateTab("medicines")}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95"
                >
                  <span>{isEn ? "Review" : "দেখুন"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
