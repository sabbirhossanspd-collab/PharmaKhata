"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Plus, RotateCcw, Trash2 } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatDisplayDate } from "@/lib/dates";
import { formatCurrency, formatNumberLocale } from "@/lib/format";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

/**
 * Expired/near-expiry stock return tracker with Pending Credit summary and 1-click settlement.
 */
export function ExpiryReturnsTab() {
  const {
    todayISO,
    shop,
    expiryReturns,
    addExpiryReturn,
    settleExpiryReturn,
    deleteExpiryReturn,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [medicineName, setMedicineName] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [qty, setQty] = useState("1");
  const [creditAmount, setCreditAmount] = useState("");
  const [returnedDate, setReturnedDate] = useState("");

  const { pendingTotal, pendingCount } = useMemo(() => {
    return expiryReturns.reduce(
      (acc, r) => {
        if (r.status === "pending_credit") {
          acc.pendingTotal += r.creditAmount;
          acc.pendingCount += 1;
        }
        return acc;
      },
      { pendingTotal: 0, pendingCount: 0 }
    );
  }, [expiryReturns]);

  const openModal = () => {
    setReturnedDate(todayISO || "2026-12-05");
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!medicineName.trim() || !supplierName.trim()) return;

    setSubmitting(true);
    const ok = await addExpiryReturn({
      medicineName: medicineName.trim(),
      supplierName: supplierName.trim(),
      qty: Math.max(1, Math.round(Number(qty) || 1)),
      creditAmount: Math.max(0, Number(creditAmount) || 0),
      returnedDate: returnedDate || todayISO || "2026-12-05",
    });
    setSubmitting(false);

    if (ok) {
      setMedicineName("");
      setSupplierName("");
      setQty("1");
      setCreditAmount("");
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Expiry Return Tracker" : "মেয়াদোত্তীর্ণ / রিটার্ন হিসাব"}
          </h3>
          <p className="text-xs text-slate-500">
            {isEn
              ? "Track stock returned to reps & credit owed"
              : "কোম্পানির প্রতিনিধির কাছে ফেরত দেওয়া ওষুধ ও ক্রেডিট"}
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>{isEn ? "Add Return" : "রিটার্ন যোগ করুন"}</span>
        </button>
      </div>

      {/* Pending Credit Summary Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <RotateCcw className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-medium text-amber-800">
              {isEn ? "Total Pending Credit" : "মোট পাওনা ক্রেডিট (Pending)"}
            </p>
            <p className="text-xl font-bold tracking-tight text-amber-950 tabular-nums">
              {formatCurrency(pendingTotal, currency, lang)}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums">
          {formatNumberLocale(pendingCount, lang)} {isEn ? "pending" : "টি বাকি"}
        </span>
      </div>

      {expiryReturns.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {isEn ? "No data added yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn
              ? "Log near-expiry stock returned to distributors to never lose credit."
              : "মেয়াদ কাছাকাছি থাকা ওষুধ সাপ্লায়ারকে ফেরত দিলে এখানে লিখে রাখুন।"}
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{isEn ? "Add Return" : "রিটার্ন যোগ করুন"}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {expiryReturns.map((item) => {
            const isSettled = item.status === "settled";
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-slate-900">
                      {item.medicineName}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {isEn ? "Supplier:" : "সাপ্লায়ার:"}{" "}
                      <strong className="font-medium text-slate-700">
                        {item.supplierName}
                      </strong>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isSettled
                          ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {isSettled ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      <span>
                        {isSettled
                          ? isEn
                            ? "Settled"
                            : "নিষ্পত্তি"
                          : isEn
                            ? "Pending Credit"
                            : "পাওনা আছে"}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void deleteExpiryReturn(item.id)}
                      aria-label={isEn ? "Delete return" : "রিটার্ন মুছুন"}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-xs tabular-nums">
                  <div className="flex items-center gap-3 text-slate-600">
                    <span>
                      {isEn ? "Qty:" : "পরিমাণ:"}{" "}
                      <strong className="text-slate-900">
                        {formatNumberLocale(item.qty, lang)}
                      </strong>
                    </span>
                    <span>
                      {isEn ? "Credit:" : "ক্রেডিট:"}{" "}
                      <strong className="text-[#059669]">
                        {formatCurrency(item.creditAmount, currency, lang)}
                      </strong>
                    </span>
                    <span className="text-slate-400">
                      {formatDisplayDate(item.returnedDate, lang)}
                    </span>
                  </div>

                  {!isSettled && (
                    <button
                      type="button"
                      onClick={() => void settleExpiryReturn(item.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-[#059669] transition hover:bg-emerald-100 active:scale-95"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {isEn ? "Credit Received" : "টাকা/মাল পাওয়া গেছে"}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BottomSheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEn ? "Log Expiry Return" : "রিটার্ন এন্ট্রি যোগ করুন"}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Medicine Name *" : "ওষুধের নাম *"}
            </label>
            <input
              type="text"
              required
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder={isEn ? "e.g. Seclo 20mg" : "যেমন: Seclo 20mg"}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Supplier / Distributor / Rep *" : "কোম্পানি / সাপ্লায়ার *"}
            </label>
            <input
              type="text"
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder={
                isEn ? "e.g. Square Pharma MR" : "যেমন: Square Pharma / পরিবেশক"
              }
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "Quantity *" : "পরিমাণ (পিস/বক্স) *"}
              </label>
              <input
                type="number"
                required
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? `Credit Value (${currency}) *` : `পাওনা মূল্য (${currency}) *`}
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.5"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="450"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Returned Date *" : "ফেরতের তারিখ *"}
            </label>
            <input
              type="date"
              required
              value={returnedDate}
              onChange={(e) => setReturnedDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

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
                ? "Save Return"
                : "সংরক্ষণ করুন"}
          </button>
        </form>
      </BottomSheetModal>
    </div>
  );
}
