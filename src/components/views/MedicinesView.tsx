"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Download, Minus, Plus, Search, Trash2 } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { downloadCSV } from "@/lib/csv";
import { addDaysISO, formatBanglaDate } from "@/lib/dates";
import { formatCurrency, formatNumberBN } from "@/lib/format";
import { getMedicineExpiryStatus } from "@/lib/pharmacyStatus";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

type MedicineFilter = "all" | "expiring" | "low_stock";

const FILTER_OPTIONS: { id: MedicineFilter; label: string }[] = [
  { id: "all", label: "সব" },
  { id: "expiring", label: "মেয়াদ কাছাকাছি" },
  { id: "low_stock", label: "কম স্টক" },
];

/**
 * Medicines inventory, expiry tracking, quick +/- stock & delete controls, CSV export, and Add modal.
 */
export function MedicinesView() {
  const {
    isHydrated,
    todayISO,
    shop,
    medicines,
    adjustMedicineStock,
    addMedicine,
    deleteMedicine,
  } = usePharmacy();

  const currency = shop?.currencySymbol ?? "৳";

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MedicineFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [stock, setStock] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const openModal = () => {
    setExpiryDate(addDaysISO(todayISO || "2026-12-05", 90));
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !expiryDate) return;

    setSubmitting(true);
    const ok = await addMedicine({
      name: trimmedName,
      company: company.trim() || undefined,
      purchasePrice: Math.max(0, Number(purchasePrice) || 0),
      sellPrice: Math.max(0, Number(sellPrice) || 0),
      stock: Math.max(0, Math.round(Number(stock) || 0)),
      expiryDate,
    });
    setSubmitting(false);

    if (ok) {
      setName("");
      setCompany("");
      setPurchasePrice("");
      setSellPrice("");
      setStock("");
      setModalOpen(false);
    }
  };

  const filteredMedicines = useMemo(() => {
    if (!isHydrated) return [];
    const normalizedQuery = query.trim().toLowerCase();

    return medicines
      .map((med) => ({
        med,
        expiry: getMedicineExpiryStatus(med, todayISO),
      }))
      .filter(({ med, expiry }) => {
        if (normalizedQuery) {
          const matchesName = med.name.toLowerCase().includes(normalizedQuery);
          const matchesCompany = (med.company || "")
            .toLowerCase()
            .includes(normalizedQuery);
          if (!matchesName && !matchesCompany) return false;
        }
        if (filter === "expiring") return expiry.daysLeft <= 30;
        if (filter === "low_stock") return med.stock <= 10;
        return true;
      })
      .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);
  }, [isHydrated, medicines, query, filter, todayISO]);

  const handleExportCSV = () => {
    const headers = [
      "ওষুধের নাম",
      "কোম্পানি",
      `ক্রয় মূল্য (${currency})`,
      `বিক্রয় মূল্য (${currency})`,
      "স্টক (পিস)",
      "মেয়াদের তারিখ",
      "বাকি দিন",
    ];

    const rows = medicines.map((med) => {
      const status = getMedicineExpiryStatus(med, todayISO);
      return [
        med.name,
        med.company || "",
        med.purchasePrice,
        med.sellPrice,
        med.stock,
        med.expiryDate,
        status.daysLeft,
      ];
    });

    downloadCSV(`pharmakhata-medicines-${todayISO}.csv`, headers, rows);
  };

  if (!isHydrated) {
    return (
      <div className="space-y-3">
        <div className="h-10 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
        <div className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            ওষুধ ও মেয়াদ
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 tabular-nums">
            মোট {formatNumberBN(medicines.length)}টি ওষুধ তালিকাভুক্ত
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>নতুন ওষুধ</span>
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ওষুধ বা কোম্পানি খুঁজুন..."
          className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#059669] bg-emerald-50 text-[#059669]"
                    : "border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={medicines.length === 0}
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5 text-[#059669]" />
          <span>রিপোর্ট ডাউনলোড (CSV)</span>
        </button>
      </div>

      <div className="space-y-3">
        {medicines.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              এখনো কোনো ডেটা যোগ করা হয়নি
            </p>
            <p className="mt-1 text-xs text-slate-500">
              আপনার ফার্মেসির প্রথম ওষুধ যোগ করে মেয়াদ ও স্টক ট্র্যাক শুরু করুন।
            </p>
            <button
              type="button"
              onClick={openModal}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>ওষুধ যোগ করুন</span>
            </button>
          </div>
        ) : filteredMedicines.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              কোনো ওষুধ পাওয়া যায়নি
            </p>
            <p className="mt-1 text-xs text-slate-500">
              সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
          </div>
        ) : (
          filteredMedicines.map(({ med, expiry }) => {
            const isLowStock = med.stock <= 10;

            return (
              <article
                key={med.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-semibold text-slate-900">
                      {med.name}
                    </h3>
                    {med.company && (
                      <p className="text-xs text-slate-500">{med.company}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${expiry.badgeClass}`}
                    >
                      {expiry.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void deleteMedicine(med.id)}
                      aria-label={`${med.name} মুছে ফেলুন`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-relaxed text-slate-600 tabular-nums">
                  <span>
                    ক্রয়:{" "}
                    <strong className="font-semibold text-slate-800">
                      {formatCurrency(med.purchasePrice, currency)}
                    </strong>
                  </span>
                  <span>
                    বিক্রয়:{" "}
                    <strong className="font-semibold text-[#059669]">
                      {formatCurrency(med.sellPrice, currency)}
                    </strong>
                  </span>
                  <span className="text-slate-400">
                    মেয়াদ: {formatBanglaDate(med.expiryDate)}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">বর্তমান স্টক:</span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        isLowStock
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {formatNumberBN(med.stock)} পিস
                    </span>
                    {isLowStock && (
                      <span className="text-[11px] font-medium text-amber-600">
                        (কম স্টক)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void adjustMedicineStock(med.id, -1)}
                      disabled={med.stock <= 0}
                      aria-label={`${med.name} স্টক কমান`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void adjustMedicineStock(med.id, 1)}
                      aria-label={`${med.name} স্টক বাড়ান`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#059669] transition hover:bg-emerald-100 active:scale-95"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <BottomSheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="নতুন ওষুধ যোগ করুন"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              ওষুধের নাম *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: Napa Extra 500mg"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              কোম্পানি (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="যেমন: Beximco Pharma"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                ক্রয় মূল্য ({currency}) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.5"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="50"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                বিক্রয় মূল্য ({currency}) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.5"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="60"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                স্টক পরিমাণ *
              </label>
              <input
                type="number"
                required
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="20"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                মেয়াদের তারিখ *
              </label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      </BottomSheetModal>
    </div>
  );
}
