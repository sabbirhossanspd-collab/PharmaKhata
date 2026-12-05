"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { formatBanglaDate } from "@/lib/dates";
import { formatNumberBN } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

export type AdminReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

interface ReviewsModerationPanelProps {
  reviews: AdminReviewRow[];
  loadError: string | null;
  onReviewsChange: (
    updater: (prev: AdminReviewRow[]) => AdminReviewRow[]
  ) => void;
  onToast: (message: string) => void;
  onError: (message: string | null) => void;
}

type ReviewFilter = "all" | "pending" | "approved";

export function ReviewsModerationPanel({
  reviews,
  loadError,
  onReviewsChange,
  onToast,
  onError,
}: ReviewsModerationPanelProps) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<AdminReviewRow | null>(
    null
  );
  const [deletingReview, setDeletingReview] = useState<AdminReviewRow | null>(
    null
  );

  const [reviewerName, setReviewerName] = useState("");
  const [shopName, setShopName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [autoApprove, setAutoApprove] = useState(true);
  const [saving, setSaving] = useState(false);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    for (const r of reviews) {
      if (r.is_approved) approved += 1;
      else pending += 1;
    }
    return { pending, approved, all: reviews.length };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (filter === "pending") return reviews.filter((r) => !r.is_approved);
    if (filter === "approved") return reviews.filter((r) => r.is_approved);
    return reviews;
  }, [reviews, filter]);

  const openAddModal = () => {
    setEditingReview(null);
    setReviewerName("");
    setShopName("");
    setLocation("");
    setRating(5);
    setComment("");
    setAutoApprove(true);
    setFormOpen(true);
  };

  const openEditModal = (rev: AdminReviewRow) => {
    setEditingReview(rev);
    setReviewerName(rev.reviewer_name);
    setShopName(rev.shop_name);
    setLocation(rev.location || "");
    setRating(rev.rating);
    setComment(rev.comment);
    setAutoApprove(rev.is_approved);
    setFormOpen(true);
  };

  const handleToggleApprove = async (rev: AdminReviewRow) => {
    const nextApproved = !rev.is_approved;
    onError(null);
    setBusyId(rev.id);

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("reviews")
      .update({ is_approved: nextApproved })
      .eq("id", rev.id);

    setBusyId(null);

    if (error) {
      onError(error.message);
      return;
    }

    onReviewsChange((prev) =>
      prev.map((r) =>
        r.id === rev.id ? { ...r, is_approved: nextApproved } : r
      )
    );
    onToast(
      nextApproved
        ? `${rev.reviewer_name}-এর রিভিউ প্রকাশিত (Approved) করা হয়েছে।`
        : `${rev.reviewer_name}-এর রিভিউ লুকানো (Hidden) হয়েছে।`
    );
  };

  const handleSaveForm = async (event: FormEvent) => {
    event.preventDefault();
    const cleanName = reviewerName.trim();
    const cleanShop = shopName.trim();
    const cleanLocation = location.trim();
    const cleanComment = comment.trim();

    if (
      cleanName.length < 2 ||
      cleanShop.length < 2 ||
      cleanComment.length < 5
    ) {
      onError("দয়া করে নাম, দোকানের নাম এবং অন্তত ৫ অক্ষরের মন্তব্য দিন।");
      return;
    }

    onError(null);
    setSaving(true);

    try {
      const supabase = getSupabaseBrowserClient();

      if (editingReview) {
        const { data: updated, error } = await supabase
          .from("reviews")
          .update({
            reviewer_name: cleanName,
            shop_name: cleanShop,
            location: cleanLocation,
            rating,
            comment: cleanComment,
          })
          .eq("id", editingReview.id)
          .select("*")
          .single();

        if (error || !updated) {
          onError(error?.message || "রিভিউ আপডেট করা যায়নি।");
          return;
        }

        onReviewsChange((prev) =>
          prev.map((r) => (r.id === editingReview.id ? updated : r))
        );
        onToast("রিভিউ সফলভাবে আপডেট করা হয়েছে।");
      } else {
        const { data: inserted, error } = await supabase
          .from("reviews")
          .insert({
            reviewer_name: cleanName,
            shop_name: cleanShop,
            location: cleanLocation,
            rating,
            comment: cleanComment,
            is_approved: autoApprove,
          })
          .select("*")
          .single();

        if (error || !inserted) {
          onError(error?.message || "নতুন রিভিউ যোগ করা যায়নি।");
          return;
        }

        onReviewsChange((prev) => [inserted, ...prev]);
        onToast(
          autoApprove
            ? "নতুন রিভিউ যোগ ও প্রকাশিত হয়েছে।"
            : "নতুন রিভিউ পেন্ডিং হিসেবে সংরক্ষণ হয়েছে।"
        );
      }

      setFormOpen(false);
      setEditingReview(null);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReview) return;
    onError(null);
    setBusyId(deletingReview.id);

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", deletingReview.id);

    setBusyId(null);

    if (error) {
      onError(error.message);
      return;
    }

    const removedName = deletingReview.reviewer_name;
    const removedId = deletingReview.id;
    onReviewsChange((prev) => prev.filter((r) => r.id !== removedId));
    setDeletingReview(null);
    onToast(`${removedName}-এর রিভিউ মুছে ফেলা হয়েছে।`);
  };

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <MessageSquareQuote className="h-4 w-4 text-[#059669]" />
            <span>রিভিউ ম্যানেজমেন্ট</span>
          </h2>
          <p className="text-xs text-slate-500 tabular-nums">
            প্রকাশিত: {formatNumberBN(counts.approved)}টি • অপেক্ষমান:{" "}
            {formatNumberBN(counts.pending)}টি
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "all", label: `সব (${formatNumberBN(counts.all)})` },
                {
                  id: "pending",
                  label: `Pending (${formatNumberBN(counts.pending)})`,
                },
                {
                  id: "approved",
                  label: `Approved (${formatNumberBN(counts.approved)})`,
                },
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

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#059669] px-3 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>নতুন রিভিউ যোগ করুন</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="m-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          `reviews` লোড করা যায়নি ({loadError})। অনুগ্রহ করে নিশ্চিত করুন Supabase SQL Editor-এ নতুন `reviews` SQL রান করা হয়েছে।
        </div>
      )}

      {filteredReviews.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          এই তালিকায় এখনো কোনো রিভিউ নেই।
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {filteredReviews.map((rev) => {
            const isBusy = busyId === rev.id;
            return (
              <article key={rev.id} className="space-y-3 p-4 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${rev.rating} স্টার`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          rev.is_approved
                            ? "border-emerald-200 bg-[#ECFDF5] text-[#059669]"
                            : "border-amber-200 bg-[#FFFBEB] text-[#D97706]"
                        }`}
                      >
                        {rev.is_approved ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span>
                          {rev.is_approved ? "Approved (লাইভ)" : "Pending"}
                        </span>
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-800">
                      &ldquo;{rev.comment}&rdquo;
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <strong className="font-semibold text-slate-900">
                        {rev.reviewer_name}
                      </strong>
                      <span>• {rev.shop_name}</span>
                      {rev.location && (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {rev.location}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        • {formatBanglaDate(rev.created_at.slice(0, 10))}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleApprove(rev)}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition active:scale-95 disabled:opacity-50 ${
                        rev.is_approved
                          ? "border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                          : "border-emerald-200 bg-[#059669] text-white hover:bg-emerald-700"
                      }`}
                    >
                      {rev.is_approved ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditModal(rev)}
                      title="এডিট করুন"
                      aria-label={`${rev.reviewer_name} রিভিউ এডিট`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600 transition hover:bg-slate-50 hover:text-[#059669]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeletingReview(rev)}
                      title="মুছে ফেলুন"
                      aria-label={`${rev.reviewer_name} রিভিউ মুছুন`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Review Modal */}
      <BottomSheetModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingReview(null);
        }}
        title={
          editingReview ? "রিভিউ সম্পাদনা করুন" : "+ নতুন ক্লায়েন্ট রিভিউ যোগ করুন"
        }
      >
        <form onSubmit={handleSaveForm} className="space-y-3.5">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              রেটিং (১–৫) *
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:bg-[#FFFBEB]"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                মালিকের নাম *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="যেমন: মো. করিম"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                শহর / এলাকা
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="যেমন: ঢাকা বা কলকাতা"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              ফার্মেসির নাম *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="যেমন: করিম মেডিকেল হল"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              রিভিউ মন্তব্য *
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="WhatsApp বা ফোনে পাওয়া আসল মতামত লিখুন..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          {!editingReview && (
            <label className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={autoApprove}
                onChange={(e) => setAutoApprove(e.target.checked)}
                className="h-4 w-4 accent-[#059669]"
              />
              <span>সাথে সাথে ল্যান্ডিং পেজে প্রকাশ করুন (Auto-approve)</span>
            </label>
          )}

          <button
            type="submit"
            disabled={saving}
            className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving
              ? "সংরক্ষণ হচ্ছে..."
              : editingReview
                ? "আপডেট করুন"
                : "রিভিউ যোগ করুন"}
          </button>
        </form>
      </BottomSheetModal>

      {/* Delete Confirmation Modal */}
      <BottomSheetModal
        open={Boolean(deletingReview)}
        onClose={() => setDeletingReview(null)}
        title="রিভিউ মুছে ফেলবেন?"
      >
        {deletingReview && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-600">
              আপনি কি নিশ্চিত যে{" "}
              <strong className="text-slate-900">
                {deletingReview.reviewer_name}
              </strong>{" "}
              ({deletingReview.shop_name})-এর রিভিউটি স্থায়ীভাবে মুছে ফেলতে চান?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingReview(null)}
                className="h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={busyId === deletingReview.id}
                onClick={() => void handleConfirmDelete()}
                className="h-10 rounded-xl bg-[#DC2626] text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        )}
      </BottomSheetModal>
    </section>
  );
}
