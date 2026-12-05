"use client";

import { useEffect, useMemo, useState } from "react";
import { Languages, MapPin, Star } from "lucide-react";
import { formatDisplayDate } from "@/lib/dates";
import { formatNumberLocale } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppLanguage } from "@/types/pharmacy";
import { LandingFooter } from "./LandingFooter";
import type { ReviewRow } from "./ReviewModal";

/**
 * Fetches only is_approved = true reviews from Supabase.
 * Hides the entire Testimonials section cleanly if there are 0 approved reviews.
 */
export function LandingReviewsAndFooter() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<AppLanguage>("bn");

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

        if (!error && active && data) {
          setReviews(data);
        }
      } catch {
        // Silently hide section if unconfigured or unavailable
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

  const isEn = lang === "en";
  const showSection = !loading && reviews.length > 0;

  return (
    <>
      {showSection && (
        <section
          id="reviews"
          className="border-t border-[#E2E8F0] bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-[#FFFBEB] px-3 py-1 text-xs font-semibold text-[#D97706] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span>
                    {averageRating}{" "}
                    {isEn
                      ? `avg rating • ${formatNumberLocale(reviews.length, lang)} reviews`
                      : `গড় রেটিং • ${formatNumberLocale(reviews.length, lang)}টি রিভিউ`}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {isEn
                    ? "Trusted by Pharmacy Owners"
                    : "ফার্মেসি মালিকদের মতামত"}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {isEn
                    ? "Real feedback from verified pharmacies using PharmaKhata every day."
                    : "প্রতিদিন PharmaKhata ব্যবহার করা প্রকৃত ফার্মেসি মালিকদের অভিজ্ঞতা।"}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLang((prev) => (prev === "bn" ? "en" : "bn"))
                }
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Languages className="h-3.5 w-3.5 text-[#059669]" />
                <span>{isEn ? "বাংলায় দেখুন" : "View in English"}</span>
              </button>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-5 transition-colors hover:border-slate-300 hover:bg-white"
                >
                  <div>
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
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
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span className="truncate font-medium">
                        {review.shop_name}
                        {review.location ? ` • ${review.location}` : ""}
                      </span>
                      {review.location ? (
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      ) : (
                        <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                          {formatDisplayDate(
                            review.created_at.slice(0, 10),
                            lang
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <LandingFooter />
    </>
  );
}
