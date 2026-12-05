"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { PharmaLogo } from "@/components/landing/PharmaLogo";
import { addDaysISO, toLocalISODate } from "@/lib/dates";
import {
  formatSupabaseAuthError,
  getSupabaseBrowserClient,
} from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [pharmacyName, setPharmacyName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/app`,
          data: {
            full_name: ownerName.trim(),
            pharmacy_name: pharmacyName.trim() || "আমার ফার্মেসি",
            owner_name: ownerName.trim(),
            phone: phone.trim(),
            plan,
          },
        },
      });

      if (error) {
        setErrorMsg(
          formatSupabaseAuthError(
            error,
            "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।"
          )
        );
        return;
      }

      if (data.session?.user) {
        const trialEnd = addDaysISO(toLocalISODate(new Date()), 30);
        await supabase.from("shops").upsert(
          {
            owner_id: data.session.user.id,
            shop_name: pharmacyName.trim() || "আমার ফার্মেসি",
            phone: phone.trim() || null,
            country: "BD",
            country_code: "88",
            currency_symbol: "৳",
            language: "bn",
            plan_type: "trial",
            is_active: true,
            subscription_end: trialEnd,
          },
          { onConflict: "owner_id", ignoreDuplicates: true }
        );
        router.replace("/app");
        return;
      }

      setVerificationSent(true);
    } catch (err) {
      setErrorMsg(
        formatSupabaseAuthError(
          err,
          "অপ্রত্যাশিত ত্রুটি হয়েছে। আবার চেষ্টা করুন।"
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <VisitTracker />
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <PharmaLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>হোমপেজে ফিরুন</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.08)]">
          {verificationSent ? (
            <div className="space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">
                ইমেইল ভেরিফাই করুন
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                আপনার ইমেইলে (<strong className="text-slate-900">{email}</strong>) একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে কনফার্ম করার পর লগইন করুন।
              </p>
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <span>লগইন পেজে যান</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-slate-900">
                ফ্রি ফার্মেসি অ্যাকাউন্ট খুলুন
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                আপনার দোকানের তথ্য দিয়ে নিরাপদ ক্লাউড অ্যাকাউন্ট তৈরি করুন।
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    ফার্মেসির নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                    placeholder="যেমন: রহমান ফার্মেসি"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      মালিকের নাম *
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="আব্দুর রহমান"
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      মোবাইল নম্বর *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    ইমেইল *
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pharmacy@example.com"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-700">
                    প্যাকেজ পছন্দ করুন
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPlan("monthly")}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        plan === "monthly"
                          ? "border-[#059669] bg-emerald-50 text-[#059669]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                      }`}
                    >
                      <p className="font-semibold">মাসিক প্ল্যান</p>
                      <p className="mt-0.5 text-[11px] tabular-nums">
                        <span className="line-through opacity-60">৳৭৯৯</span>{" "}
                        ৳৩৯৯/মাস
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("yearly")}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        plan === "yearly"
                          ? "border-[#059669] bg-emerald-50 text-[#059669]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                      }`}
                    >
                      <p className="font-semibold">বাৎসরিক (সেরা)</p>
                      <p className="mt-0.5 text-[11px] tabular-nums">
                        <span className="line-through opacity-60">৳৭,৯৯৯</span>{" "}
                        ৳৩,৯৯৯/বছর
                      </p>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                      : "অ্যাকাউন্ট তৈরি করুন"}
                  </span>
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>

              <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-xs text-slate-500">
                ইতিমধ্যেই অ্যাকাউন্ট আছে?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#059669] hover:underline"
                >
                  লগইন করুন
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
