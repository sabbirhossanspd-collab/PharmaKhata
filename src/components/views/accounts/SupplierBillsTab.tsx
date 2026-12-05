"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Banknote, Building2, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { addDaysISO, formatDisplayDate } from "@/lib/dates";
import { formatCurrency, formatNumberLocale } from "@/lib/format";
import type { SupplierBill } from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

/**
 * Refined Supplier / MR Payment Tracker with soft status pills, right-aligned tabular-nums balances,
 * inline partial payment action, and bottom-sheet drawers.
 */
export function SupplierBillsTab() {
  const {
    todayISO,
    shop,
    supplierBills,
    addSupplierBill,
    recordSupplierPayment,
    deleteSupplierBill,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";

  const [addOpen, setAddOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<SupplierBill | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [supplierName, setSupplierName] = useState("");
  const [mrPhone, setMrPhone] = useState("");
  const [totalBill, setTotalBill] = useState("");
  const [paidAmount, setPaidAmount] = useState("0");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");

  const [paymentAmount, setPaymentAmount] = useState("");

  const { pendingPayables, unpaidCount } = useMemo(() => {
    return supplierBills.reduce(
      (acc, b) => {
        const remaining = Math.max(0, b.totalBill - b.paidAmount);
        if (remaining > 0) {
          acc.pendingPayables += remaining;
          acc.unpaidCount += 1;
        }
        return acc;
      },
      { pendingPayables: 0, unpaidCount: 0 }
    );
  }, [supplierBills]);

  const openAddModal = () => {
    setDueDate(addDaysISO(todayISO || "2026-12-05", 7));
    setAddOpen(true);
  };

  const handleAddSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!supplierName.trim()) return;

    setSubmitting(true);
    const ok = await addSupplierBill({
      supplierName: supplierName.trim(),
      mrPhone: mrPhone.trim() || undefined,
      totalBill: Math.max(0, Number(totalBill) || 0),
      paidAmount: Math.max(0, Number(paidAmount) || 0),
      dueDate: dueDate || undefined,
      note: note.trim() || undefined,
    });
    setSubmitting(false);

    if (ok) {
      setSupplierName("");
      setMrPhone("");
      setTotalBill("");
      setPaidAmount("0");
      setNote("");
      setAddOpen(false);
    }
  };

  const handlePaySubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!payTarget) return;
    const amt = Math.max(0, Number(paymentAmount) || 0);
    if (amt <= 0) return;

    setSubmitting(true);
    const ok = await recordSupplierPayment(payTarget.id, amt);
    setSubmitting(false);
    if (ok) {
      setPaymentAmount("");
      setPayTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Supplier / MR Bills" : "সাপ্লায়ার ও এমআর বিল"}
          </h3>
          <p className="text-xs text-[#64748B] tabular-nums">
            {isEn
              ? `${formatNumberLocale(unpaidCount, lang)} pending invoices`
              : `${formatNumberLocale(unpaidCount, lang)}টি বিল পরিশোধ বাকি`}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>{isEn ? "Add Bill" : "বিল যোগ"}</span>
        </button>
      </div>

      {/* Pending Payables Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
            <Building2 className="h-4 w-4" strokeWidth={1.85} />
          </span>
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              {isEn ? "Pending Payables" : "সাপ্লায়ার মোট বাকি"}
            </p>
            <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(pendingPayables, currency, lang)}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-red-200/70 bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-semibold text-[#DC2626] tabular-nums">
          {formatNumberLocale(supplierBills.length, lang)}{" "}
          {isEn ? "bills" : "টি বিল"}
        </span>
      </div>

      {supplierBills.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
            <Building2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {isEn ? "No supplier bills yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {isEn
              ? "Track distributor invoices, partial payments, and due dates cleanly."
              : "কোম্পানি বা ডিস্ট্রিবিউটরের চালান ও আংশিক পেমেন্ট এখানে ট্র্যাক করুন।"}
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{isEn ? "Add Supplier Bill" : "সাপ্লায়ার বিল যোগ করুন"}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {supplierBills.map((bill) => {
            const remaining = Math.max(0, bill.totalBill - bill.paidAmount);
            const isSettled = remaining <= 0;

            return (
              <article
                key={bill.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
                        {bill.supplierName}
                      </h4>
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          isSettled
                            ? "border-emerald-200/70 bg-[#ECFDF5] text-[#059669]"
                            : "border-red-200/70 bg-[#FEF2F2] text-[#DC2626]"
                        }`}
                      >
                        {isSettled && <CheckCircle2 className="h-3 w-3" />}
                        {isSettled
                          ? isEn
                            ? "Paid"
                            : "পরিশোধিত"
                          : isEn
                            ? "Due"
                            : "বাকি"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#64748B] tabular-nums">
                      {bill.mrPhone
                        ? `MR: ${bill.mrPhone}`
                        : isEn
                          ? "No MR phone"
                          : "ফোন নেই"}
                      {bill.dueDate
                        ? ` • ${isEn ? "Due:" : "তারিখ:"} ${formatDisplayDate(bill.dueDate, lang)}`
                        : ""}
                    </p>
                    {bill.note && (
                      <p className="mt-1 truncate text-xs text-[#64748B]">
                        {bill.note}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <div className="text-right">
                      <span className="block text-[10px] font-medium text-[#64748B]">
                        {isEn ? "Remaining" : "বাকি"}
                      </span>
                      <strong
                        className={`text-[15px] font-bold tabular-nums ${
                          isSettled ? "text-[#059669]" : "text-[#DC2626]"
                        }`}
                      >
                        {formatCurrency(remaining, currency, lang)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteSupplierBill(bill.id)}
                      aria-label={isEn ? "Delete bill" : "বিল মুছুন"}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs tabular-nums">
                  <div className="flex items-center gap-3 text-[#64748B]">
                    <span>
                      {isEn ? "Bill:" : "বিল:"}{" "}
                      <strong className="font-semibold text-slate-800">
                        {formatCurrency(bill.totalBill, currency, lang)}
                      </strong>
                    </span>
                    <span>
                      {isEn ? "Paid:" : "জমা:"}{" "}
                      <strong className="font-semibold text-[#059669]">
                        {formatCurrency(bill.paidAmount, currency, lang)}
                      </strong>
                    </span>
                  </div>

                  {!isSettled && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(bill);
                        setPaymentAmount("");
                      }}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-[#ECFDF5] px-3 text-xs font-semibold text-[#059669] transition hover:bg-emerald-100 active:scale-95"
                    >
                      <Banknote className="h-3.5 w-3.5" />
                      <span>{isEn ? "Pay Bill" : "পেমেন্ট দিন"}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Supplier Bill Bottom Sheet */}
      <BottomSheetModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={isEn ? "Add Supplier / MR Bill" : "নতুন সাপ্লায়ার বিল"}
      >
        <form onSubmit={handleAddSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Supplier / Company Name *" : "সাপ্লায়ার / কোম্পানির নাম *"}
            </label>
            <input
              type="text"
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder={
                isEn ? "e.g. Incepta Distributor" : "যেমন: Incepta / পরিবেশক"
              }
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "MR Phone (Optional)" : "এমআর ফোন (ঐচ্ছিক)"}
              </label>
              <input
                type="tel"
                value={mrPhone}
                onChange={(e) => setMrPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "Due Date (Optional)" : "পরিশোধের তারিখ (ঐচ্ছিক)"}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? `Total Bill (${currency}) *` : `মোট বিল (${currency}) *`}
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.5"
                value={totalBill}
                onChange={(e) => setTotalBill(e.target.value)}
                placeholder="5000"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn
                  ? `Already Paid (${currency})`
                  : `অগ্রিম / জমা (${currency})`}
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="0"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Note / Invoice No (Optional)" : "নোট / চালান নং (ঐচ্ছিক)"}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isEn ? "e.g. INV-402" : "যেমন: চালান নং ৪০২"}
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
                ? "Save Bill"
                : "বিল সংরক্ষণ করুন"}
          </button>
        </form>
      </BottomSheetModal>

      {/* Partial / Full Supplier Payment Bottom Sheet */}
      <BottomSheetModal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={isEn ? "Pay Supplier Bill" : "সাপ্লায়ার পেমেন্ট পরিশোধ"}
      >
        {payTarget && (
          <form onSubmit={handlePaySubmit} className="space-y-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <p className="font-semibold text-slate-900">
                {payTarget.supplierName}
              </p>
              <p className="mt-1 text-[#64748B] tabular-nums">
                {isEn ? "Remaining:" : "বাকি আছে:"}{" "}
                <strong className="text-[#DC2626]">
                  {formatCurrency(
                    Math.max(0, payTarget.totalBill - payTarget.paidAmount),
                    currency,
                    lang
                  )}
                </strong>
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  {isEn
                    ? `Payment Amount (${currency}) *`
                    : `পরিশোধের পরিমাণ (${currency}) *`}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPaymentAmount(
                      String(
                        Math.max(0, payTarget.totalBill - payTarget.paidAmount)
                      )
                    )
                  }
                  className="text-[11px] font-semibold text-[#059669] hover:underline"
                >
                  {isEn ? "Pay Full" : "পুরোটা পরিশোধ"}
                </button>
              </div>
              <input
                type="number"
                required
                min="1"
                max={Math.max(0, payTarget.totalBill - payTarget.paidAmount)}
                step="0.5"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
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
                  ? "Confirm Payment"
                  : "পেমেন্ট নিশ্চিত করুন"}
            </button>
          </form>
        )}
      </BottomSheetModal>
    </div>
  );
}
