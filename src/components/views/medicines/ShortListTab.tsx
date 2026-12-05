"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  MessageCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import {
  buildShortListExportText,
  buildWhatsAppShareTextUrl,
  formatNumberLocale,
} from "@/lib/format";

/**
 * Daily Short List / Customer Demand Log with 1-tap quick input, +1 counter, and WhatsApp/Copy export.
 */
export function ShortListTab() {
  const {
    shop,
    shortList,
    addShortListItem,
    incrementShortListCount,
    toggleShortListStatus,
    deleteShortListItem,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const shopName = shop?.shopName ?? "PharmaKhata";

  const [quickName, setQuickName] = useState("");
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);

  const pendingItems = useMemo(
    () => shortList.filter((item) => item.status === "pending"),
    [shortList]
  );

  const exportText = useMemo(
    () => buildShortListExportText(pendingItems, shopName, lang),
    [pendingItems, shopName, lang]
  );

  const handleQuickAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!quickName.trim() || adding) return;

    setAdding(true);
    const ok = await addShortListItem(quickName);
    setAdding(false);
    if (ok) {
      setQuickName("");
    }
  };

  const handleCopyList = async () => {
    if (pendingItems.length === 0) return;
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Daily Short List" : "দৈনিক শর্ট লিস্ট / ডিমান্ড"}
          </h3>
          <p className="text-xs text-slate-500 tabular-nums">
            {isEn
              ? `${formatNumberLocale(pendingItems.length, lang)} pending items to order`
              : `${formatNumberLocale(pendingItems.length, lang)}টি ওষুধ অর্ডার বাকি`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={pendingItems.length === 0}
            onClick={() => void handleCopyList()}
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                <span className="text-[#059669]">
                  {isEn ? "Copied" : "কপি হয়েছে"}
                </span>
              </>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5 text-slate-500" />
                <span>{isEn ? "Copy" : "কপি"}</span>
              </>
            )}
          </button>

          {pendingItems.length > 0 ? (
            <a
              href={buildWhatsAppShareTextUrl(exportText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-[#059669] transition hover:bg-[#059669] hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-slate-50 px-2.5 text-xs font-semibold text-slate-300"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
          )}
        </div>
      </div>

      {/* 1-Tap Quick Input */}
      <form
        onSubmit={handleQuickAdd}
        className="flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <input
          type="text"
          required
          value={quickName}
          onChange={(e) => setQuickName(e.target.value)}
          placeholder={
            isEn
              ? "Type missing medicine & tap Add..."
              : "ফুরিয়ে যাওয়া ওষুধের নাম লিখে যোগ করুন..."
          }
          className="h-10 min-w-0 flex-1 rounded-xl bg-[#F8FAFC] px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={adding || !quickName.trim()}
          className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-[#059669] px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>{isEn ? "Add" : "যোগ"}</span>
        </button>
      </form>

      {shortList.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {isEn ? "No data added yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isEn
              ? "When customers ask for out-of-stock medicines, log them here in 1 tap."
              : "কাস্টমার যেসব ওষুধ চেয়ে পাননি, উপরে ১-ক্লিকে লিখে রাখুন ও সাপ্লায়ারকে পাঠান।"}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          {shortList.map((item) => {
            const isOrdered = item.status === "ordered";
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`truncate text-sm font-semibold ${
                        isOrdered
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {item.medicineName}
                    </p>
                    <span className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                      x{formatNumberLocale(item.requestedCount, lang)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {isOrdered
                      ? isEn
                        ? "Ordered"
                        : "অর্ডার করা হয়েছে"
                      : isEn
                        ? "Pending order"
                        : "অর্ডার বাকি"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!isOrdered && (
                    <button
                      type="button"
                      onClick={() => void incrementShortListCount(item.id)}
                      className="inline-flex h-8 items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 active:scale-95 tabular-nums"
                    >
                      +1
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void toggleShortListStatus(item.id)}
                    className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition active:scale-95 ${
                      isOrdered
                        ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {isOrdered
                        ? isEn
                          ? "Ordered"
                          : "অর্ডারড"
                        : isEn
                          ? "Mark Ordered"
                          : "অর্ডার করুন"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void deleteShortListItem(item.id)}
                    aria-label={isEn ? "Delete item" : "আইটেম মুছুন"}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
