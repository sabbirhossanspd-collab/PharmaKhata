"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus, Wallet } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatBanglaDate, getMonthKey } from "@/lib/dates";
import { formatNumberBN, formatTaka } from "@/lib/format";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

/**
 * Simple pharmacy cashbook with monthly summary banner and daily entry logging.
 */
export function AccountsView() {
  const { isHydrated, todayISO, cashbook, addCashbookEntry } = usePharmacy();

  const [modalOpen, setModalOpen] = useState(false);

  // Add cashbook entry form state
  const [date, setDate] = useState("");
  const [sales, setSales] = useState("");
  const [expenses, setExpenses] = useState("");
  const [due, setDue] = useState("");
  const [note, setNote] = useState("");

  const openModal = () => {
    setDate(todayISO || "2026-12-03");
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!date) return;

    addCashbookEntry({
      date,
      sales: Math.max(0, Number(sales) || 0),
      expenses: Math.max(0, Number(expenses) || 0),
      due: Math.max(0, Number(due) || 0),
      note: note.trim() || undefined,
    });

    setSales("");
    setExpenses("");
    setDue("");
    setNote("");
    setModalOpen(false);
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

  if (!isHydrated) {
    return (
      <div className="space-y-3">
        <div className="h-36 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            দৈনিক হিসাব খাতা
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 tabular-nums">
            মোট {formatNumberBN(cashbook.length)} দিনের হিসাব সংরক্ষিত
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>আজকের হিসাব লিখুন</span>
        </button>
      </div>

      {/* Monthly Summary Banner */}
      <section
        aria-label="মাসিক হিসাবের সারসংক্ষেপ"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
              <Wallet className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">
                চলতি মাসের নিট ক্যাশ
              </p>
              <p
                className={`text-xl font-bold tracking-tight tabular-nums ${
                  monthlyTotals.netCash >= 0
                    ? "text-[#059669]"
                    : "text-red-600"
                }`}
              >
                {formatTaka(monthlyTotals.netCash)}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[10px] font-medium text-slate-500">
            বিক্রি - খরচ - বাকি
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#F8FAFC] p-2.5">
            <p className="text-[11px] text-slate-500">মোট বিক্রি</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
              {formatTaka(monthlyTotals.sales)}
            </p>
          </div>
          <div className="rounded-xl bg-red-50/60 p-2.5">
            <p className="text-[11px] text-red-600">মোট খরচ</p>
            <p className="mt-0.5 text-sm font-semibold text-red-700 tabular-nums">
              {formatTaka(monthlyTotals.expenses)}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50/70 p-2.5">
            <p className="text-[11px] text-amber-700">মোট বাকি</p>
            <p className="mt-0.5 text-sm font-semibold text-amber-700 tabular-nums">
              {formatTaka(monthlyTotals.due)}
            </p>
          </div>
        </div>
      </section>

      {/* Chronological Daily Cashbook List */}
      <section aria-label="দৈনিক হিসাবের তালিকা" className="space-y-2.5">
        <h3 className="px-0.5 text-sm font-semibold text-slate-900">
          দৈনিক লেনদেন
        </h3>

        <div className="space-y-2.5">
          {sortedEntries.map((entry) => {
            const dailyNet = entry.sales - entry.expenses - entry.due;

            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">
                      {formatBanglaDate(entry.date)}
                    </p>
                    {entry.note && (
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {entry.note}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-medium text-slate-400">
                      নিট ক্যাশ
                    </p>
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        dailyNet >= 0 ? "text-[#059669]" : "text-red-600"
                      }`}
                    >
                      {formatTaka(dailyNet)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-xs tabular-nums">
                  <span className="text-slate-600">
                    বিক্রি:{" "}
                    <strong className="font-semibold text-slate-900">
                      {formatTaka(entry.sales)}
                    </strong>
                  </span>
                  <span className="text-slate-600">
                    খরচ:{" "}
                    <strong className="font-semibold text-red-600">
                      {formatTaka(entry.expenses)}
                    </strong>
                  </span>
                  <span className="text-slate-600">
                    বাকি:{" "}
                    <strong className="font-semibold text-amber-600">
                      {formatTaka(entry.due)}
                    </strong>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Add Daily Cashbook Modal */}
      <BottomSheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="আজকের হিসাব লিখুন"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              তারিখ *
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
              মোট বিক্রি (৳) *
            </label>
            <input
              type="number"
              required
              min="0"
              value={sales}
              onChange={(e) => setSales(e.target.value)}
              placeholder="১৫০০০"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                মোট খরচ (৳) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                placeholder="২০০০"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                বাকি (৳) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                placeholder="৫০০"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              নোট (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="যেমন: সন্ধ্যার ক্যাশ ক্লোজিং"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              হিসাব সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </BottomSheetModal>
    </div>
  );
}
