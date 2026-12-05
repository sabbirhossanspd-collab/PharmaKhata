"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PharmaLogo } from "@/components/landing/PharmaLogo";

export default function RegisterPage() {
  const router = useRouter();
  const [pharmacyName, setPharmacyName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState<"pilot" | "standard">("pilot");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    try {
      window.localStorage.setItem(
        "pharmakhata_profile_v1",
        JSON.stringify({
          pharmacyName: pharmacyName.trim() || "রহমান ফার্মেসি",
          ownerName: ownerName.trim(),
          phone: phone.trim(),
          plan,
        })
      );
    } catch {
      // Ignore storage errors.
    }
    router.push("/app");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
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
          <h1 className="text-xl font-bold text-slate-900">
            ফ্রি ফার্মেসি অ্যাকাউন্ট খুলুন
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            মাত্র ১ মিনিটে আপনার ফার্মেসির নাম দিয়ে PharmaKhata শুরু করুন।
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                মালিকের নাম *
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="যেমন: মো. আব্দুর রহমান"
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

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                প্যাকেজ পছন্দ করুন
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlan("pilot")}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    plan === "pilot"
                      ? "border-[#059669] bg-emerald-50 text-[#059669]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                  }`}
                >
                  <p className="font-semibold">পাইলট</p>
                  <p className="mt-0.5 text-[11px] tabular-nums">
                    ৳৫,০০০ + ৳৫০০/মাস
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPlan("standard")}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    plan === "standard"
                      ? "border-[#059669] bg-emerald-50 text-[#059669]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600"
                  }`}
                >
                  <p className="font-semibold">স্ট্যান্ডার্ড</p>
                  <p className="mt-0.5 text-[11px] tabular-nums">
                    ৳১,০০০/মাস
                  </p>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <span>অ্যাকাউন্ট তৈরি করে অ্যাপে যান</span>
              <ArrowRight className="h-4 w-4" />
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
        </div>
      </div>
    </div>
  );
}
