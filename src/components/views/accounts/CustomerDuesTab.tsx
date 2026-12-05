"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Banknote,
  CheckCircle2,
  MessageCircle,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatDisplayDate } from "@/lib/dates";
import {
  buildCustomerDueWhatsAppUrl,
  formatCurrency,
  formatNumberLocale,
} from "@/lib/format";
import type { CustomerDue } from "@/types/pharmacy";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

/**
 * Customer Credit / Baki Ledger with partial/full payment logging and 1-click bilingual WhatsApp reminders.
 */
export function CustomerDuesTab() {
  const {
    shop,
    customerDues,
    addCustomerDue,
    recordCustomerPayment,
    deleteCustomerDue,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const currency = shop?.currencySymbol ?? "৳";
  const shopName = shop?.shopName ?? "PharmaKhata";
  const countryCode = shop?.countryCode ?? "88";

  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<CustomerDue | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [totalDue, setTotalDue] = useState("");
  const [note, setNote] = useState("");

  const [paymentAmount, setPaymentAmount] = useState("");

  const { totalReceivable, activeCount } = useMemo(() => {
    return customerDues.reduce(
      (acc, d) => {
        if (d.totalDue > 0) {
          acc.totalReceivable += d.totalDue;
          acc.activeCount += 1;
        }
        return acc;
      },
      { totalReceivable: 0, activeCount: 0 }
    );
  }, [customerDues]);

  const filteredDues = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? customerDues.filter(
          (d) =>
            d.customerName.toLowerCase().includes(q) ||
            (d.phone || "").toLowerCase().includes(q)
        )
      : customerDues;
    return [...list].sort((a, b) => b.totalDue - a.totalDue);
  }, [customerDues, query]);

  const handleAddSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!customerName.trim()) return;

    setSubmitting(true);
    const ok = await addCustomerDue({
      customerName: customerName.trim(),
      phone: phone.trim() || undefined,
      totalDue: Math.max(0, Number(totalDue) || 0),
      note: note.trim() || undefined,
    });
    setSubmitting(false);

    if (ok) {
      setCustomerName("");
      setPhone("");
      setTotalDue("");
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
    const ok = await recordCustomerPayment(payTarget.id, amt);
    setSubmitting(false);
    if (ok) {
      setPaymentAmount("");
      setPayTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Customer Credit / Baki" : "কাস্টমার বাকি খাতা"}
          </h3>
          <p className="text-xs text-slate-500 tabular-nums">
            {isEn
              ? `${formatNumberLocale(activeCount, lang)} accounts with due balance`
              : `${formatNumberLocale(activeCount, lang)} জনের বাকি পাওনা রয়েছে`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>{isEn ? "Add Due" : "বাকি যোগ"}</span>
        </button>
      </div>

      {/* Summary Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div>
          <p className="text-xs font-medium text-amber-800">
            {isEn ? "Total Customer Due" : "মোট বাকি পাওনা"}
          </p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-amber-950 tabular-nums">
            {formatCurrency(totalReceivable, currency, lang)}
          </p>
        </div>
        <span className="rounded-full border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums">
          {formatNumberLocale(customerDues.length, lang)}{" "}
          {isEn ? "total" : "জন মোট"}
        </span>
      </div>

      {customerDues.length > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Search customer name or phone..."
                : "ক্রেতার নাম বা ফোন নম্বর খুঁজুন..."
            }
            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:outline-none"
          />
        </div>
      )}

      {customerDues.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {isEn ? "No data added yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn
              ? "Add customer credit balances to collect payments and send WhatsApp reminders."
              : "বাকিতে ওষুধ বিক্রি করলে ক্রেতার নাম ও পরিমাণ লিখে রাখুন।"}
          </p>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{isEn ? "Add Customer Due" : "বাকি যোগ করুন"}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDues.map((item) => {
            const isPaid = item.totalDue <= 0;
            const waUrl =
              item.phone && !isPaid
                ? buildCustomerDueWhatsAppUrl(
                    item.customerName,
                    item.phone,
                    item.totalDue,
                    currency,
                    shopName,
                    countryCode,
                    lang
                  )
                : null;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="truncate text-sm font-semibold text-slate-900">
                        {item.customerName}
                      </h4>
                      {isPaid && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                          <CheckCircle2 className="h-3 w-3" />
                          {isEn ? "Paid" : "পরিশোধিত"}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {item.phone || (isEn ? "No phone" : "ফোন নেই")} •{" "}
                      {formatDisplayDate(item.updatedAt.slice(0, 10), lang)}
                    </p>
                    {item.note && (
                      <p className="mt-1 text-xs text-slate-600">{item.note}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-start gap-2">
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-400">
                        {isEn ? "Due" : "বাকি"}
                      </span>
                      <strong
                        className={`text-sm font-bold tabular-nums ${
                          isPaid ? "text-[#059669]" : "text-amber-700"
                        }`}
                      >
                        {formatCurrency(item.totalDue, currency, lang)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteCustomerDue(item.id)}
                      aria-label={isEn ? "Delete due" : "বাকি মুছুন"}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {!isPaid && (
                  <div className="mt-3 flex items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(item);
                        setPaymentAmount("");
                      }}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
                    >
                      <Banknote className="h-3.5 w-3.5" />
                      <span>
                        {isEn ? "Record Payment" : "পেমেন্ট জমা দিন"}
                      </span>
                    </button>

                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-[#059669] transition hover:bg-[#059669] hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{isEn ? "Remind" : "তাগাদা"}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-slate-50 px-3 text-xs font-semibold text-slate-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{isEn ? "No Phone" : "নম্বর নেই"}</span>
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Add Due Modal */}
      <BottomSheetModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={isEn ? "Add Customer Due" : "নতুন বাকি এন্ট্রি"}
      >
        <form onSubmit={handleAddSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Customer Name *" : "ক্রেতার নাম *"}
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={isEn ? "e.g. Kamal Uddin" : "যেমন: কামাল উদ্দিন"}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "Phone (for WhatsApp)" : "মোবাইল নম্বর (ঐচ্ছিক)"}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? `Due Amount (${currency}) *` : `বাকির পরিমাণ (${currency}) *`}
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.5"
                value={totalDue}
                onChange={(e) => setTotalDue(e.target.value)}
                placeholder="500"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Note (Optional)" : "নোট / ওষুধের বিবরণ (ঐচ্ছিক)"}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={isEn ? "e.g. Monthly insulin" : "যেমন: ডায়াবেটিসের ওষুধ"}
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
                ? "Save Due"
                : "সংরক্ষণ করুন"}
          </button>
        </form>
      </BottomSheetModal>

      {/* Partial / Full Payment Modal */}
      <BottomSheetModal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={isEn ? "Record Customer Payment" : "বাকি টাকা জমা নিন"}
      >
        {payTarget && (
          <form onSubmit={handlePaySubmit} className="space-y-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <p className="font-semibold text-slate-900">
                {payTarget.customerName}
              </p>
              <p className="mt-1 text-slate-600 tabular-nums">
                {isEn ? "Current Due:" : "বর্তমান বাকি:"}{" "}
                <strong className="text-amber-700">
                  {formatCurrency(payTarget.totalDue, currency, lang)}
                </strong>
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  {isEn
                    ? `Payment Received (${currency}) *`
                    : `জমাকৃত টাকা (${currency}) *`}
                </label>
                <button
                  type="button"
                  onClick={() => setPaymentAmount(String(payTarget.totalDue))}
                  className="text-[11px] font-semibold text-[#059669] hover:underline"
                >
                  {isEn ? "Full Amount" : "পুরো টাকা"}
                </button>
              </div>
              <input
                type="number"
                required
                min="1"
                max={payTarget.totalDue}
                step="0.5"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder={String(payTarget.totalDue)}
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
                  ? "Updating..."
                  : "আপডেট হচ্ছে..."
                : isEn
                  ? "Confirm Payment"
                  : "জমা নিশ্চিত করুন"}
            </button>
          </form>
        )}
      </BottomSheetModal>
    </div>
  );
}
