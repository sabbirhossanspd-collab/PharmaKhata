"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import type { AppLanguage } from "@/types/pharmacy";

export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (review: ReviewRow) => void;
  shopId?: string;
  defaultShopName?: string;
  lang?: AppLanguage;
}

/**
 * Bilingual modal form allowing authenticated shop owners to submit a pending review (is_approved = false).
 */
export function ReviewModal({
  open,
  onClose,
  onSubmitted,
  shopId,
  defaultShopName = "",
  lang = "bn",
}: ReviewModalProps) {
  const isEn = lang === "en";

  const [reviewerName, setReviewerName] = useState("");
  const [shopName, setShopName] = useState(defaultShopName);
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const cleanName = reviewerName.trim();
    const cleanShop = shopName.trim();
    const cleanLocation = location.trim();
    const cleanComment = comment.trim();

    if (
      cleanName.length < 2 ||
      cleanShop.length < 2 ||
      cleanComment.length < 5
    ) {
      setErrorMsg(
        isEn
          ? "Please enter your name, shop name, and a comment (at least 5 chars)."
          : "দয়া করে আপনার নাম, দোকানের নাম এবং অন্তত ৫ অক্ষরের মতামত লিখুন।"
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          shop_id: shopId ?? null,
          reviewer_name: cleanName,
          shop_name: cleanShop,
          location: cleanLocation,
          rating,
          comment: cleanComment,
          is_approved: false,
        })
        .select("*")
        .single();

      if (error || !data) {
        setErrorMsg(
          error?.message ||
            (isEn
              ? "Could not submit review. Please try again."
              : "রিভিউ জমা দেওয়া যায়নি। একটু পর আবার চেষ্টা করুন।")
        );
        return;
      }

      onSubmitted(data);
      setReviewerName("");
      setLocation("");
      setRating(5);
      setComment("");
      onClose();
    } catch {
      setErrorMsg(
        isEn
          ? "Connection error. Please try again."
          : "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title={isEn ? "Leave a Review" : "রিভিউ দিন / আপনার অভিজ্ঞতা"}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            {isEn ? "Rating *" : "রেটিং দিন *"}
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star`}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:bg-[#FFFBEB] active:scale-95"
                >
                  <Star
                    className={`h-5 w-5 ${
                      active
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Your Name *" : "আপনার নাম *"}
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder={isEn ? "e.g. Abdur Rahman" : "যেমন: মো. আব্দুর রহমান"}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Location (City)" : "এলাকা / শহর"}
            </label>
            <input
              type="text"
              maxLength={80}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={isEn ? "e.g. Dhaka / Kolkata" : "যেমন: ঢাকা বা কলকাতা"}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            {isEn ? "Pharmacy Name *" : "ফার্মেসির নাম *"}
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder={isEn ? "e.g. Rahman Pharmacy" : "যেমন: রহমান ফার্মেসি"}
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            {isEn ? "Your Review *" : "আপনার মতামত *"}
          </label>
          <textarea
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isEn
                ? "Share how PharmaKhata helps your pharmacy..."
                : "PharmaKhata ব্যবহার করে আপনার অভিজ্ঞতা লিখুন..."
            }
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting
            ? isEn
              ? "Submitting..."
              : "জমা হচ্ছে..."
            : isEn
              ? "Submit Review"
              : "রিভিউ জমা দিন"}
        </button>
      </form>
    </BottomSheetModal>
  );
}
