"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Download, Lock, Plus, Trash2, Wallet } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { downloadCSV } from "@/lib/csv";
import { formatDisplayDate, getMonthKey } from "@/lib/dates";
import { formatCurrency, formatNumberLocale } from "@/lib/format";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { CsvUpgradeModal } from "@/components/ui/CsvUpgradeModal";
import { CustomerDuesTab } from "@/components/views/accounts/CustomerDuesTab";
import { SupplierBillsTab } from "@/components/views/accounts/SupplierBillsTab";

type AccountsSubTab = "cashbook" | "customer_dues" | "supplier_bills";

/**
 * Refined Accounts view with Apple-style segmented controls,
 * high-whitespace summary cards, tabular-nums metrics, and bottom-sheet modal.
 */
export function AccountsView() {
  const {
    isHydrated,
    todayISO,
    shop,
    cashbook,
    customerDues,
    supplierBills,
    addCashbookEntry,
    deleteCashbookEntry,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";
  const isCsvLocked = shop?.planType === "monthly";

  const [subTab, setSubTab] = useState<AccountsSubTab>("cashbook");
  const [modalOpen, setModalOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [date, setDate] = useState("");
  const [sales, setSales] = useState("");
  const [expenses, setExpenses] = useState("");
  const [due, setDue] = useState("");
  const [note, setNote] = useState("");

  const openModal = () => {
    setDate(todayISO || "2026-12-05");
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date) return;

    setSubmitting(true);
    const ok = await addCashbookEntry({
      date,
      sales: Math.max(0, Number(sales) || 0),
      expenses: Math.max(0, Number(expenses) || 0),
      due: Math.max(0, Number(due) || 0),
      note: note.trim() || undefined,
    });
    setSubmitting(false);

    if (ok) {
      setSales("");
      setExpenses("");
      setDue("");
      setNote("");
      setModalOpen(false);
    }
  };

  const { monthlyTotals, sortedEntries } = useMemo(() => {
    if (!isHydrated) {
      return {
        monthlyTotals: { sales: 0, expenses: 0, due: 0, netCash: 0 },
        sortedEntries: [],
      };
    }

    const currentMonth = getMonthKey(todayISO);
    const monthEntries = cashbook.filter(
      (entry) => getMonthKey(entry.date) === currentMonth
    );
    const summaryPool = monthEntries.length > 0 ? monthEntries : cashbook;

    const totals = summaryPool.reduce(
      (acc, entry) => {
        acc.sales += entry.sales;
        acc.expenses += entry.expenses;
        acc.due += entry.due;
        return acc;
      },
      { sales: 0, expenses: 0, due: 0 }
    );

    const netCash = totals.sales - totals.expenses - totals.due;
    const sorted = [...cashbook].sort((a, b) => b.date.localeCompare(a.date));

    return {
      monthlyTotals: { ...totals, netCash },
      sortedEntries: sorted,
    };
  }, [isHydrated, cashbook, todayISO]);

  const activeDuesCount = useMemo(
    () => customerDues.filter((d) => d.totalDue > 0).length,
    [customerDues]
  );

  const unpaidSuppliersCount = useMemo(
    () => supplierBills.filter((b) => b.totalBill - b.paidAmount > 0).length,
    [supplierBills]
  );

  const handleExportCSV = () => {
    const headers = [
      isEn ? "Date" : "তারিখ",
      isEn ? `Sales (${currency})` : `মোট বিক্রি (${currency})`,
      isEn ? `Expenses (${currency})` : `মোট খরচ (${currency})`,
      isEn ? `Due (${currency})` : `বাকি (${currency})`,
      isEn ? `Net Cash (${currency})` : `নিট ক্যাশ (${currency})`,
      isEn ? "Note" : "নোট",
    ];

    const rows = sortedEntries.map((entry) => [
      entry.date,
      entry.sales,
      entry.expenses,
      entry.due,
      entry.sales - entry.expenses - entry.due,
      entry.note || "",
    ]);

    downloadCSV(`pharmakhata-cashbook-${todayISO}.csv`, headers, rows);
  };

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        <div className="h-10 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-36 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="space-y-2.5">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Apple-Style Segmented Control: [ক্যাশবুক | বাকি খাতা | সাপ্লায়ার] */}
      <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
        {(
          [
            {
              id: "cashbook",
              label: isEn ? "Cashbook" : "ক্যাশবুক",
              badge: cashbook.length,
            },
            {
              id: "customer_dues",
              label: isEn ? "Baki" : "বাকি খাতা",
              badge: activeDuesCount,
            },
            {
              id: "supplier_bills",
              label: isEn ? "Suppliers" : "সাপ্লায়ার",
              badge: unpaidSuppliersCount,
            },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex h-8 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                  : "text-[#64748B] hover:text-slate-900"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                    active
                      ? "bg-[#ECFDF5] text-[#059669]"
                      : "bg-slate-200/70 text-[#64748B]"
                  }`}
                >
                  {formatNumberLocale(tab.badge, lang)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {subTab === "customer_dues" ? (
        <CustomerDuesTab />
      ) : subTab === "supplier_bills" ? (
        <SupplierBillsTab />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                {isEn ? "Daily Cashbook" : "দৈনিক হিসাব খাতা"}
              </h2>
              <p className="text-xs text-[#64748B] tabular-nums">
                {isEn
                  ? `${formatNumberLocale(cashbook.length, lang)} days recorded`
                  : `মোট ${formatNumberLocale(cashbook.length, lang)} দিনের হিসাব সংরক্ষিত`}
              </p>
            </div>

            <button
              type="button"
              onClick={openModal}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>{isEn ? "Add Entry" : "আজকের হিসাব"}</span>
            </button>
          </div>

          <section
            aria-label={isEn ? "Monthly Cash Summary" : "মাসিক হিসাবের সারসংক্ষেপ"}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                  <Wallet className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#64748B]">
                    {isEn ? "Monthly Net Cash" : "চলতি মাসের নিট ক্যাশ"}
                  </p>
                  <p
                    className={`text-xl font-bold tracking-tight tabular-nums ${
                      monthlyTotals.netCash >= 0
                        ? "text-[#059669]"
                        : "text-[#DC2626]"
                    }`}
                  >
                    {formatCurrency(monthlyTotals.netCash, currency, lang)}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[10px] font-medium text-[#64748B]">
                {isEn ? "Sales - Exp - Due" : "বিক্রি - খরচ - বাকি"}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                <p className="text-[11px] font-medium text-[#64748B]">
                  {isEn ? "Sales" : "মোট বিক্রি"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {formatCurrency(monthlyTotals.sales, currency, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FEF2F2]/70 p-2.5">
                <p className="text-[11px] font-medium text-[#DC2626]">
                  {isEn ? "Expenses" : "মোট খরচ"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#DC2626] tabular-nums">
                  {formatCurrency(monthlyTotals.expenses, currency, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFFBEB]/80 p-2.5">
                <p className="text-[11px] font-medium text-[#D97706]">
                  {isEn ? "Due" : "মোট বাকি"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#D97706] tabular-nums">
                  {formatCurrency(monthlyTotals.due, currency, lang)}
                </p>
              </div>
            </div>
          </section>

          <section
            aria-label={isEn ? "Daily Cashbook List" : "দৈনিক হিসাবের তালিকা"}
            className="space-y-3"
          >
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-[14px] font-semibold text-slate-900">
                {isEn ? "Daily Entries" : "দৈনিক লেনদেন"}
              </h3>

              <button
                type="button"
                onClick={() => {
                  if (isCsvLocked) {
                    setUpgradeOpen(true);
                    return;
                  }
                  handleExportCSV();
                }}
                disabled={!isCsvLocked && sortedEntries.length === 0}
                aria-label={isCsvLocked ? "Upgrade to export CSV" : "Export CSV"}
                className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 disabled:opacity-40 ${
                  isCsvLocked
                    ? "border-amber-200/80 bg-[#FFFBEB] text-[#D97706] hover:bg-amber-100/70"
                    : "border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {isCsvLocked ? (
                  <Lock className="h-3 w-3 text-[#D97706]" />
                ) : (
                  <Download className="h-3.5 w-3.5 text-[#059669]" />
                )}
                <span>CSV</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {sortedEntries.length === 0 ? (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                    <Wallet className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-900">
                    {isEn ? "No entries recorded yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {isEn
                      ? "Log daily sales, expenses, and credit balances in 30 seconds."
                      : "প্রতিদিনের বিক্রি, খরচ ও বাকি হিসাব লিখে রাখতে নিচের বাটনে চাপ দিন।"}
                  </p>
                  <button
                    type="button"
                    onClick={openModal}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{isEn ? "Add Entry" : "হিসাব যোগ করুন"}</span>
                  </button>
                </div>
              ) : (
                sortedEntries.map((entry) => {
                  const dailyNet = entry.sales - entry.expenses - entry.due;

                  return (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-slate-300"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold tracking-tight text-slate-900 tabular-nums">
                            {formatDisplayDate(entry.date, lang)}
                          </p>
                          {entry.note && (
                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                              {entry.note}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <div className="text-right">
                            <p className="text-[10px] font-medium text-[#64748B]">
                              {isEn ? "Net Cash" : "নিট ক্যাশ"}
                            </p>
                            <p
                              className={`text-[15px] font-bold tabular-nums ${
                                dailyNet >= 0
                                  ? "text-[#059669]"
                                  : "text-[#DC2626]"
                              }`}
                            >
                              {formatCurrency(dailyNet, currency, lang)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void deleteCashbookEntry(entry.id)}
                            aria-label={
                              isEn ? "Delete entry" : "হিসাব মুছে ফেলুন"
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs tabular-nums">
                        <span className="text-[#64748B]">
                          {isEn ? "Sales:" : "বিক্রি:"}{" "}
                          <strong className="font-semibold text-slate-900">
                            {formatCurrency(entry.sales, currency, lang)}
                          </strong>
                        </span>
                        <span className="text-[#64748B]">
                          {isEn ? "Exp:" : "খরচ:"}{" "}
                          <strong className="font-semibold text-[#DC2626]">
                            {formatCurrency(entry.expenses, currency, lang)}
                          </strong>
                        </span>
                        <span className="text-[#64748B]">
                          {isEn ? "Due:" : "বাকি:"}{" "}
                          <strong className="font-semibold text-[#D97706]">
                            {formatCurrency(entry.due, currency, lang)}
                          </strong>
                        </span>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>

          <BottomSheetModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title={isEn ? "Log Today's Cashbook" : "আজকের হিসাব লিখুন"}
          >
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn ? "Date *" : "তারিখ *"}
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn ? `Total Sales (${currency}) *` : `মোট বিক্রি (${currency}) *`}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={sales}
                  onChange={(e) => setSales(e.target.value)}
                  placeholder="15000"
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {isEn ? `Expenses (${currency}) *` : `মোট খরচ (${currency}) *`}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    placeholder="2000"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {isEn ? `Due (${currency}) *` : `বাকি (${currency}) *`}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={due}
                    onChange={(e) => setDue(e.target.value)}
                    placeholder="500"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  {isEn ? "Note (Optional)" : "নোট (ঐচ্ছিক)"}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    isEn ? "e.g. Evening cash closing" : "যেমন: সন্ধ্যার ক্যাশ ক্লোজিং"
                  }
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                />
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
                      ? "Save Cashbook"
                      : "হিসাব সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </BottomSheetModal>

          <CsvUpgradeModal
            open={upgradeOpen}
            onClose={() => setUpgradeOpen(false)}
            lang={lang}
            currency={currency}
          />
        </>
      )}
    </div>
  );
}
