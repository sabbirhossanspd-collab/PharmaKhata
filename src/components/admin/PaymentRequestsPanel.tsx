"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, CreditCard, XCircle } from "lucide-react";
import { formatCurrency, formatNumberBN } from "@/lib/format";
import type { PaymentRequest, PaymentStatus, Shop } from "@/types/pharmacy";

interface PaymentRequestsPanelProps {
  requests: PaymentRequest[];
  shops: Shop[];
  ownerEmails: Record<string, string>;
  busyRequestId: string | null;
  loadError: string | null;
  onApprove: (request: PaymentRequest) => Promise<void>;
  onReject: (request: PaymentRequest) => Promise<void>;
}

type StatusFilter = "pending" | "all" | PaymentStatus;

export function PaymentRequestsPanel({
  requests,
  shops,
  ownerEmails,
  busyRequestId,
  loadError,
  onApprove,
  onReject,
}: PaymentRequestsPanelProps) {
  const [filter, setFilter] = useState<StatusFilter>("pending");

  const shopsById = useMemo(() => {
    const map: Record<string, Shop> = {};
    for (const s of shops) {
      map[s.id] = s;
    }
    return map;
  }, [shops]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const r of requests) {
      if (r.status === "pending") pending += 1;
      else if (r.status === "approved") approved += 1;
      else if (r.status === "rejected") rejected += 1;
    }
    return { pending, approved, rejected, all: requests.length };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (filter === "all") return requests;
    return requests.filter((r) => r.status === filter);
  }, [requests, filter]);

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <CreditCard className="h-4 w-4 text-[#059669]" />
            <span>পেমেন্ট রিকোয়েস্ট ও ভেরিফিকেশন</span>
          </h2>
          <p className="text-xs text-slate-500 tabular-nums">
            অপেক্ষমান: {formatNumberBN(counts.pending)}টি • মোট:{" "}
            {formatNumberBN(counts.all)}টি
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "pending", label: `Pending (${formatNumberBN(counts.pending)})` },
              { id: "all", label: `সব (${formatNumberBN(counts.all)})` },
              { id: "approved", label: `Approved (${formatNumberBN(counts.approved)})` },
              { id: "rejected", label: `Rejected (${formatNumberBN(counts.rejected)})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-8 rounded-xl border px-3 text-xs font-semibold transition ${
                filter === tab.id
                  ? "border-[#059669] bg-emerald-50 text-[#059669]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="m-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          `payment_requests` লোড করা যায়নি ({loadError})। অনুগ্রহ করে নিশ্চিত করুন Supabase SQL Editor-এ নতুন টেবিলের SQL রান করা হয়েছে।
        </div>
      )}

      {filteredRequests.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          {filter === "pending"
            ? "বর্তমানে কোনো পেন্ডিং পেমেন্ট রিকোয়েস্ট নেই।"
            : "এই ক্যাটাগরিতে কোনো পেমেন্ট রিকোয়েস্ট নেই।"}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">ফার্মেসি</th>
                  <th className="px-4 py-3.5">প্ল্যান ও পরিমাণ</th>
                  <th className="px-4 py-3.5">মাধ্যম ও TrxID</th>
                  <th className="px-4 py-3.5">স্ট্যাটাস</th>
                  <th className="px-6 py-3.5 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredRequests.map((req) => {
                  const shop = shopsById[req.shopId];
                  const email = shop ? ownerEmails[shop.ownerId] : undefined;
                  const isBusy = busyRequestId === req.id;

                  return (
                    <tr key={req.id} className="hover:bg-[#F8FAFC]/70">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {shop?.shopName || `Shop ${req.shopId.slice(0, 8)}`}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {email || shop?.phone || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-bold text-[#059669] tabular-nums">
                          {formatCurrency(req.amount, req.currency)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {req.planName === "yearly"
                            ? "বাৎসরিক (+৩৬৫ দিন)"
                            : "মাসিক (+৩০ দিন)"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {req.method}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {req.trxId}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                          প্রেরক: {req.senderNumber} •{" "}
                          {req.createdAt.slice(0, 10)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <RequestStatusBadge status={req.status} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        {req.status === "pending" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void onApprove(req)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#059669] px-3 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void onReject(req)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-100 active:scale-95 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            সম্পন্ন
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[#E2E8F0] md:hidden">
            {filteredRequests.map((req) => {
              const shop = shopsById[req.shopId];
              const isBusy = busyRequestId === req.id;

              return (
                <div key={req.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {shop?.shopName || `Shop ${req.shopId.slice(0, 8)}`}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-[#059669] tabular-nums">
                        {formatCurrency(req.amount, req.currency)} •{" "}
                        {req.planName === "yearly"
                          ? "বাৎসরিক (+৩৬৫ দিন)"
                          : "মাসিক (+৩০ দিন)"}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.status} />
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-700">
                        {req.method}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        TrxID: {req.trxId}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-500 tabular-nums">
                      প্রেরক: {req.senderNumber} • {req.createdAt.slice(0, 10)}
                    </p>
                  </div>

                  {req.status === "pending" && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void onApprove(req)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#059669] text-xs font-semibold text-white active:scale-[0.98] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void onReject(req)}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 active:scale-[0.98] disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function RequestStatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
        <CheckCircle2 className="h-3 w-3" />
        <span>Approved</span>
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
        <XCircle className="h-3 w-3" />
        <span>Rejected</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      <Clock className="h-3 w-3" />
      <span>Pending</span>
    </span>
  );
}
