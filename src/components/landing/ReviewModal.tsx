"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (review: ReviewRow) => void;
}

/**
 * Modal form allowing pharmacy owners/visitors to submit a review to Supabase.
 */
export function ReviewModal({ open, onClose, onSubmitted }: ReviewModalProps) {
  const [reviewerName, setReviewerName] = useState("");
  const [pharmacyName, setPharmacyName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const cleanName = reviewerName.trim();
    const cleanPharmacy = pharmacyName.trim();
    const cleanComment = comment.trim();

    if (cleanName.length < 2 || cleanPharmacy.length < 2 || cleanComment.length < 5) {
      setErrorMsg("দয়া করে নাম, ফার্মেসির নাম এবং অন্তত ৫ অক্ষরের মতামত লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          reviewer_name: cleanName,
          pharmacy_name: cleanPharmacy,
          rating,
          comment: cleanComment,
          is_approved: true,
        })
        .select("*")
        .single();

      if (error || !data) {
        setErrorMsg("রিভিউ জমা দেওয়া যায়নি। একটু পর আবার চেষ্টা করুন।");
        return;
      }

      onSubmitted(data);
      setReviewerName("");
      setPharmacyName("");
      setRating(5);
      setComment("");
      onClose();
    } catch {
      setErrorMsg("সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BottomSheetModal open={open} onClose={onClose} title="আপনার রিভিউ দিন">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            রেটিং দিন *
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} স্টার`}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:bg-amber-50 active:scale-95"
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

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            আপনার নাম *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="যেমন: মো. আব্দুর রহমান"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            ফার্মেসির নাম ও এলাকা *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={pharmacyName}
            onChange={(e) => setPharmacyName(e.target.value)}
            placeholder="যেমন: রহমান ফার্মেসি, মিরপুর"
            className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            আপনার মতামত *
          </label>
          <textarea
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="PharmaKhata ব্যবহার করে আপনার অভিজ্ঞতা লিখুন..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? "জমা হচ্ছে..." : "রিভিউ জমা দিন"}
        </button>
      </form>
    </BottomSheetModal>
  );
}
