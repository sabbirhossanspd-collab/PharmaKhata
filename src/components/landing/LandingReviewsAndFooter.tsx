"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import { formatBanglaDate } from "@/lib/dates";
import { formatNumberBN } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { LandingFooter } from "./LandingFooter";
import { ReviewModal, type ReviewRow } from "./ReviewModal";

/**
 * Displays verified pharmacy owner reviews from Supabase + triggers the "রিভিউ দিন" modal from both the section and footer.
 */
export function LandingReviewsAndFooter() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [thankYouVisible, setThankYouVisible] = useState(false);

  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("reviews")
          .select("*")
          .eq("is_approved", true)
          .order("created_at", { ascending: false })
          .limit(6);

        if (error) throw error;
        if (active && data) {
          setReviews(data);
        }
      } catch (err) {
        if (active) {
          setFetchError(
            err instanceof Error ? err.message : "রিভিউ লোড করা যায়নি।"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return "5.0";
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmitted = (newReview: ReviewRow) => {
    setReviews((prev) => [newReview, ...prev].slice(0, 6));
    setThankYouVisible(true);
    setTimeout(() => setThankYouVisible(false), 4000);
  };

  return (
    <>
      <section
        id="reviews"
        className="border-t border-[#E2E8F0] bg-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-amber-800 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {averageRating} গড় রেটিং • {formatNumberBN(reviews.length)}টি রিভিউ
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                ফার্মেসি মালিকদের মতামত
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                দেশের বিভিন্ন জেলার ফার্মেসি মালিকরা প্রতিদিন কীভাবে PharmaKhata ব্যবহার করছেন।
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#059669] bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#059669] transition hover:bg-[#059669] hover:text-white active:scale-[0.98]"
            >
              <MessageSquarePlus className="h-4 w-4" strokeWidth={2} />
              <span>রিভিউ দিন</span>
            </button>
          </div>

          {thankYouVisible && (
            <div
              role="status"
              className="animate-tab-enter mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-[#059669]"
            >
              ধন্যবাদ! আপনার মূল্যবান রিভিউ সফলভাবে যুক্ত হয়েছে।
            </div>
          )}

          {fetchError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {fetchError}
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                এখনো কোনো রিভিউ যুক্ত হয়নি
              </p>
              <p className="mt-1 text-xs text-slate-500">
                প্রথম রিভিউ দিতে &ldquo;রিভিউ দিন&rdquo; বাটনে ক্লিক করুন।
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div>
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} স্টার রেটিং`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-slate-700">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#E2E8F0] pt-3.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {review.reviewer_name}
                    </p>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">{review.pharmacy_name}</span>
                      <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                        {formatBanglaDate(review.created_at.slice(0, 10))}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <LandingFooter onOpenReview={() => setModalOpen(true)} />

      <ReviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={handleSubmitted}
      />
    </>
  );
}
