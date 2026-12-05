"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PharmaLogo } from "@/components/landing/PharmaLogo";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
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
            আপনার ফার্মেসিতে লগইন করুন
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            আপনার নিবন্ধিত মোবাইল নম্বর দিয়ে ড্যাশবোর্ডে প্রবেশ করুন।
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
              <label className="mb-1 block text-xs font-medium text-slate-700">
                পিন বা পাসওয়ার্ড *
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••••"
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <span>লগইন করুন</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4">
            <Link
              href="/app"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              ডেমো ফার্মেসিতে সরাসরি প্রবেশ করুন
            </Link>
          </div>

          <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-xs text-slate-500">
            নতুন ফার্মেসি?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#059669] hover:underline"
            >
              ফ্রি শুরু করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
