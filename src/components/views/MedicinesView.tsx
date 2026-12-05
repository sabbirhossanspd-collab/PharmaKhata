"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Download, Minus, Plus, Search, Trash2 } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { downloadCSV } from "@/lib/csv";
import { addDaysISO, formatDisplayDate } from "@/lib/dates";
import { formatCurrency, formatNumberLocale } from "@/lib/format";
import {
  getDeadStockStatus,
  getMedicineExpiryStatus,
} from "@/lib/pharmacyStatus";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { ExpiryReturnsTab } from "@/components/views/medicines/ExpiryReturnsTab";
import { ShortListTab } from "@/components/views/medicines/ShortListTab";

type MedicineSubTab = "stock" | "returns" | "short_list";
type MedicineFilter = "all" | "expiring" | "low_stock" | "dead_stock";

/**
 * Medicines module with 3 sub-tabs: [স্টক | রিটার্ন | শর্ট লিস্ট],
 * generic name search, dead stock alerts (60+ days), expiry returns, and short list.
 */
export function MedicinesView() {
  const {
    isHydrated,
    todayISO,
    shop,
    medicines,
    expiryReturns,
    shortList,
    adjustMedicineStock,
    addMedicine,
    deleteMedicine,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";

  const [subTab, setSubTab] = useState<MedicineSubTab>("stock");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MedicineFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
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
      genericName: genericName.trim() || undefined,
      company: company.trim() || undefined,
      purchasePrice: Math.max(0, Number(purchasePrice) || 0),
      sellPrice: Math.max(0, Number(sellPrice) || 0),
      stock: Math.max(0, Math.round(Number(stock) || 0)),
      expiryDate,
    });
    setSubmitting(false);

    if (ok) {
      setName("");
      setGenericName("");
      setCompany("");
      setPurchasePrice("");
      setSellPrice("");
      setStock("");
      setModalOpen(false);
    }
  };

  const pendingReturnsCount = useMemo(
    () => expiryReturns.filter((r) => r.status === "pending_credit").length,
    [expiryReturns]
  );

  const pendingShortCount = useMemo(
    () => shortList.filter((s) => s.status === "pending").length,
    [shortList]
  );

  const deadStockCount = useMemo(() => {
    if (!isHydrated) return 0;
    return medicines.filter((m) => getDeadStockStatus(m, todayISO).isDead)
      .length;
  }, [isHydrated, medicines, todayISO]);

  const filteredMedicines = useMemo(() => {
    if (!isHydrated) return [];
    const normalizedQuery = query.trim().toLowerCase();

    return medicines
      .map((med) => ({
        med,
        expiry: getMedicineExpiryStatus(med, todayISO, lang),
        dead: getDeadStockStatus(med, todayISO),
      }))
      .filter(({ med, expiry, dead }) => {
        if (normalizedQuery) {
          const matchesName = med.name.toLowerCase().includes(normalizedQuery);
          const matchesGeneric = (med.genericName || "")
            .toLowerCase()
            .includes(normalizedQuery);
          const matchesCompany = (med.company || "")
            .toLowerCase()
            .includes(normalizedQuery);
          if (!matchesName && !matchesGeneric && !matchesCompany) return false;
        }
        if (filter === "expiring") return expiry.daysLeft <= 30;
        if (filter === "low_stock") return med.stock <= 10;
        if (filter === "dead_stock") return dead.isDead;
        return true;
      })
      .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);
  }, [isHydrated, medicines, query, filter, todayISO, lang]);

  const handleExportCSV = () => {
    const headers = [
      isEn ? "Medicine Name" : "ওষুধের নাম",
      isEn ? "Generic Name" : "জেনেরিক নাম",
      isEn ? "Company" : "কোম্পানি",
      isEn ? `Purchase Price (${currency})` : `ক্রয় মূল্য (${currency})`,
      isEn ? `Sell Price (${currency})` : `বিক্রয় মূল্য (${currency})`,
      isEn ? "Stock" : "স্টক (পিস)",
      isEn ? "Expiry Date" : "মেয়াদের তারিখ",
      isEn ? "Last Sold" : "সর্বশেষ বিক্রি",
      isEn ? "Days Left" : "বাকি দিন",
    ];

    const rows = medicines.map((med) => {
      const status = getMedicineExpiryStatus(med, todayISO, lang);
      return [
        med.name,
        med.genericName || "",
        med.company || "",
        med.purchasePrice,
        med.sellPrice,
        med.stock,
        med.expiryDate,
        med.lastSoldAt,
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

  const filterOptions: { id: MedicineFilter; label: string }[] = [
    { id: "all", label: isEn ? "All" : "সব" },
    { id: "expiring", label: isEn ? "Expiring Soon" : "মেয়াদ কাছাকাছি" },
    { id: "low_stock", label: isEn ? "Low Stock" : "কম স্টক" },
    {
      id: "dead_stock",
      label: isEn
        ? `Dead Stock (${formatNumberLocale(deadStockCount, lang)})`
        : `ডেড স্টক (${formatNumberLocale(deadStockCount, lang)})`,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Compact 3 Sub-Tabs: [স্টক | রিটার্ন | শর্ট লিস্ট] */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {(
          [
            {
              id: "stock",
              label: isEn ? "Stock" : "স্টক",
              badge: medicines.length,
            },
            {
              id: "returns",
              label: isEn ? "Returns" : "রিটার্ন",
              badge: pendingReturnsCount,
            },
            {
              id: "short_list",
              label: isEn ? "Short List" : "শর্ট লিস্ট",
              badge: pendingShortCount,
            },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#059669] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {formatNumberLocale(tab.badge, lang)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {subTab === "returns" ? (
        <ExpiryReturnsTab />
      ) : subTab === "short_list" ? (
        <ShortListTab />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {isEn ? "Medicines & Expiry" : "ওষুধ ও মেয়াদ"}
              </h2>
              <p className="text-xs leading-relaxed text-slate-500 tabular-nums">
                {isEn
                  ? `${formatNumberLocale(medicines.length, lang)} medicines listed`
                  : `মোট ${formatNumberLocale(medicines.length, lang)}টি ওষুধ তালিকাভুক্ত`}
              </p>
            </div>

            <button
              type="button"
              onClick={openModal}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>{isEn ? "Add Medicine" : "নতুন ওষুধ"}</span>
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Search brand, generic name, or company..."
                  : "ব্র্যান্ড, জেনেরিক নাম বা কোম্পানি খুঁজুন..."
              }
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {filterOptions.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? opt.id === "dead_stock"
                          ? "border-amber-500 bg-amber-50 text-amber-800"
                          : "border-[#059669] bg-emerald-50 text-[#059669]"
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
              <span>CSV</span>
            </button>
          </div>

          <div className="space-y-3">
            {medicines.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  {isEn ? "No data added yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {isEn
                    ? "Add your first medicine to track stock, generic alternatives, and expiry."
                    : "আপনার ফার্মেসির প্রথম ওষুধ যোগ করে মেয়াদ, জেনেরিক ও স্টক ট্র্যাক শুরু করুন।"}
                </p>
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isEn ? "Add Medicine" : "ওষুধ যোগ করুন"}</span>
                </button>
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  {isEn ? "No medicines found" : "কোনো ওষুধ পাওয়া যায়নি"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {isEn
                    ? "Try changing your search term or filter."
                    : "সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।"}
                </p>
              </div>
            ) : (
              filteredMedicines.map(({ med, expiry, dead }) => {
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
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          {med.genericName && (
                            <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                              {med.genericName}
                            </span>
                          )}
                          {med.company && (
                            <span className="text-xs text-slate-500">
                              {med.company}
                            </span>
                          )}
                        </div>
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
                          aria-label={
                            isEn
                              ? `Delete ${med.name}`
                              : `${med.name} মুছে ফেলুন`
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {dead.isDead && (
                      <div className="mt-2">
                        <span className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          {isEn
                            ? `Dead Stock (${dead.daysSinceSold}d unsold)`
                            : "ডেড স্টক (৬০+ দিন)"}
                        </span>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-relaxed text-slate-600 tabular-nums">
                      <span>
                        {isEn ? "Buy:" : "ক্রয়:"}{" "}
                        <strong className="font-semibold text-slate-800">
                          {formatCurrency(med.purchasePrice, currency, lang)}
                        </strong>
                      </span>
                      <span>
                        {isEn ? "Sell:" : "বিক্রয়:"}{" "}
                        <strong className="font-semibold text-[#059669]">
                          {formatCurrency(med.sellPrice, currency, lang)}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        {isEn ? "Exp:" : "মেয়াদ:"}{" "}
                        {formatDisplayDate(med.expiryDate, lang)}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          {isEn ? "Stock:" : "বর্তমান স্টক:"}
                        </span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums ${
                            isLowStock
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {formatNumberLocale(med.stock, lang)}{" "}
                          {isEn ? "pcs" : "পিস"}
                        </span>
                        {isLowStock && (
                          <span className="text-[11px] font-medium text-amber-600">
                            {isEn ? "(Low)" : "(কম স্টক)"}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void adjustMedicineStock(med.id, -1)}
                          disabled={med.stock <= 0}
                          aria-label={
                            isEn
                              ? `Decrease stock for ${med.name}`
                              : `${med.name} স্টক কমান`
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void adjustMedicineStock(med.id, 1)}
                          aria-label={
                            isEn
                              ? `Increase stock for ${med.name}`
                              : `${med.name} স্টক বাড়ান`
                          }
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
            title={isEn ? "Add New Medicine" : "নতুন ওষুধ যোগ করুন"}
          >
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn ? "Brand / Medicine Name *" : "ওষুধের নাম *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    isEn ? "e.g. Napa Extra 500mg" : "যেমন: Napa Extra 500mg"
                  }
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn
                    ? "Generic Name (Optional)"
                    : "জেনেরিক নাম / উপাদান (ঐচ্ছিক)"}
                </label>
                <input
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder={
                    isEn ? "e.g. Paracetamol + Caffeine" : "যেমন: Paracetamol 500mg"
                  }
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn ? "Company (Optional)" : "কোম্পানি (ঐচ্ছিক)"}
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={
                    isEn ? "e.g. Beximco Pharma" : "যেমন: Beximco Pharma"
                  }
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {isEn
                      ? `Purchase Price (${currency}) *`
                      : `ক্রয় মূল্য (${currency}) *`}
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
                    {isEn
                      ? `Sell Price (${currency}) *`
                      : `বিক্রয় মূল্য (${currency}) *`}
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
                    {isEn ? "Stock Qty *" : "স্টক পরিমাণ *"}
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
                    {isEn ? "Expiry Date *" : "মেয়াদের তারিখ *"}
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
                  {submitting
                    ? isEn
                      ? "Saving..."
                      : "সংরক্ষণ হচ্ছে..."
                    : isEn
                      ? "Save Medicine"
                      : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </BottomSheetModal>
        </>
      )}
    </div>
  );
}
