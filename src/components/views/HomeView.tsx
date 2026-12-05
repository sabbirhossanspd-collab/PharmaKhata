"use client";

import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CalendarClock,
  MessageCircle,
  PackageMinus,
  Users,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatBanglaDate } from "@/lib/dates";
import {
  buildWhatsAppRefillUrl,
  formatCurrency,
  formatNumberBN,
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
 * Today's action dashboard with 2x2 KPIs, WhatsApp refill follow-ups, and expiry alerts.
 */
export function HomeView({ onNavigateTab }: HomeViewProps) {
  const { isHydrated, todayISO, shop, medicines, patients, cashbook } =
    usePharmacy();

  const currency = shop?.currencySymbol ?? "৳";
  const shopName = shop?.shopName ?? "আমার ফার্মেসি";
  const countryCode = shop?.countryCode ?? "88";

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
        <div className="h-44 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-40 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  const medicinesWithStatus = medicines
    .map((med) => ({
      med,
      expiry: getMedicineExpiryStatus(med, todayISO),
    }))
    .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);

  const expiringSoonCount = medicinesWithStatus.filter(
    (item) => item.expiry.daysLeft <= 30
  ).length;
  const hasCriticalExpiry = medicinesWithStatus.some(
    (item) => item.expiry.daysLeft <= 15
  );
  const lowStockCount = medicines.filter((med) => med.stock <= 10).length;

  const duePatients = patients
    .map((patient) => ({
      patient,
      refill: getPatientRefillStatus(patient, todayISO),
    }))
    .filter((item) => item.refill.isDueSoon)
    .sort((a, b) => a.refill.daysUntilRefill - b.refill.daysUntilRefill);

  const todaySales = cashbook
    .filter((entry) => entry.date === todayISO)
    .reduce((sum, entry) => sum + entry.sales, 0);

  const topExpiring = medicinesWithStatus.slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between px-0.5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            আজকের কার্যক্রম
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 tabular-nums">
            {formatBanglaDate(todayISO)}
          </p>
        </div>
        <span className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
          সক্রিয় ড্যাশবোর্ড
        </span>
      </div>

      {/* 2x2 Summary Grid */}
      <section aria-label="আজকের সারসংক্ষেপ" className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab("medicines")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                hasCriticalExpiry
                  ? "bg-red-50 text-red-600"
                  : "bg-amber-50 text-amber-600"
              }`}
            >
              <CalendarClock className="h-4 w-4" strokeWidth={2} />
            </span>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                hasCriticalExpiry ? "text-red-600" : "text-amber-600"
              }`}
            >
              ৩০ দিনে
            </span>
          </div>
          <div className="mt-3">
            <p
              className={`text-2xl font-bold tracking-tight tabular-nums ${
                hasCriticalExpiry ? "text-red-600" : "text-amber-600"
              }`}
            >
              {formatNumberBN(expiringSoonCount)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              মেয়াদ শেষ হচ্ছে
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("medicines")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <PackageMinus className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="text-[11px] font-medium text-amber-600 tabular-nums">
              ≤ ১০ পিস
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold tracking-tight text-amber-600 tabular-nums">
              {formatNumberBN(lowStockCount)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              কম স্টক
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("patients")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
              <Users className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="text-[11px] font-medium text-[#059669] tabular-nums">
              ৩ দিনে
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
              {formatNumberBN(duePatients.length)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              আজকের রিফিল
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("accounts")}
          className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
              <Banknote className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              আজ
            </span>
          </div>
          <div className="mt-3">
            <p className="truncate text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(todaySales, currency)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              আজকের বিক্রি
            </p>
          </div>
        </button>
      </section>

      {/* Today's Refill Follow-Up Section */}
      <section aria-label="আজকের রিফিল ফলো-আপ" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-sm font-semibold text-slate-900">
            আজকের রিফিল ফলো-আপ
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab("patients")}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] hover:underline"
          >
            <span>{patients.length === 0 ? "+ রোগী যোগ করুন" : "সব দেখুন"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          {duePatients.length === 0 ? (
            <div className="p-5 text-center text-xs text-slate-500">
              {patients.length === 0
                ? "এখনো কোনো ডেটা যোগ করা হয়নি — রোগী ট্যাব থেকে নিয়মিত রোগী যোগ করুন।"
                : "আগামী ৩ দিনের মধ্যে কোনো রোগীর রিফিল বাকি নেই।"}
            </div>
          ) : (
            duePatients.map(({ patient, refill }) => (
              <div
                key={patient.id}
                className="flex items-center justify-between gap-3 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {patient.name}
                    </p>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums ${refill.badgeClass}`}
                    >
                      {refill.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs leading-relaxed text-slate-500 tabular-nums">
                    {patient.medicineName} • {patient.phone}
                  </p>
                </div>

                <a
                  href={buildWhatsAppRefillUrl(
                    patient.name,
                    patient.phone,
                    patient.medicineName,
                    shopName,
                    countryCode
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>WhatsApp</span>
                </a>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Top 3 Expiry Alerts Section */}
      <section aria-label="মেয়াদ শেষের অ্যালার্ট" className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <span>মেয়াদ শেষের অ্যালার্ট</span>
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab("medicines")}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] hover:underline"
          >
            <span>
              {medicines.length === 0 ? "+ ওষুধ যোগ করুন" : "ওষুধ তালিকা"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          {topExpiring.length === 0 ? (
            <div className="p-5 text-center text-xs text-slate-500">
              এখনো কোনো ডেটা যোগ করা হয়নি — ওষুধ ট্যাব থেকে প্রথম ওষুধ যোগ করুন।
            </div>
          ) : (
            topExpiring.map(({ med, expiry }) => (
              <div
                key={med.id}
                className="flex items-center justify-between gap-3 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {med.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 tabular-nums">
                    স্টক: {formatNumberBN(med.stock)} পিস • মেয়াদ:{" "}
                    {formatBanglaDate(med.expiryDate)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${expiry.badgeClass}`}
                >
                  {expiry.label}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
