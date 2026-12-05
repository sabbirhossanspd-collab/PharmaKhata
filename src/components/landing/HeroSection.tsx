import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";

/**
 * High-converting Bangla hero section with dual CTAs and live mobile app preview card.
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-[#F8FAFC]">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
        {/* Left Copy & CTAs */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-xs font-medium text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            <span>বাংলাদেশের স্থানীয় ফার্মেসির জন্য • ~১MB লাইটওয়েট PWA</span>
          </div>

          <h1 className="mt-5 text-3xl font-bold leading-[1.28] tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
            ফার্মেসির এক্সপায়ারি লস বন্ধ করুন,{" "}
            <span className="text-[#059669]">রেগুলার কাস্টমার ধরে রাখুন</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
            মেয়াদ শেষ হওয়ার ৩০ দিন আগেই অ্যালার্ট পান, নিয়মিত রোগীদের ১-ক্লিকে WhatsApp রিফিল মেসেজ পাঠান এবং প্রতিদিনের বিক্রি-বাকি হিসাব রাখুন সহজ বাংলায়।
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              <span>ফ্রি শুরু করুন</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </Link>

            <InstallAppButton
              variant="secondary"
              label="অ্যাপ ইনস্টল করুন"
              className="w-full sm:w-auto"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
              <span>Play Store ছাড়াই ইনস্টল</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
              <span>মোবাইল ও ডেস্কটপ উপযোগী</span>
            </span>
            <Link
              href="/app"
              className="inline-flex items-center gap-1 font-semibold text-[#059669] hover:underline"
            >
              <span>লাইভ ডেমো অ্যাপ দেখুন</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Right Mobile App Preview Card */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-sm rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.12)]">
            {/* Mock Sticky App Header */}
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  রহমান ফার্মেসি
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-[#059669]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                  অনলাইন
                </span>
              </div>
              <span className="rounded-full bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-slate-500 tabular-nums">
                আজকের ড্যাশবোর্ড
              </span>
            </div>

            {/* Mock 2 KPI Cards */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <CalendarClock className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[10px] font-medium text-red-600 tabular-nums">
                    ৩০ দিনে
                  </span>
                </div>
                <p className="mt-2 text-xl font-bold text-red-600 tabular-nums">
                  ৪
                </p>
                <p className="text-[11px] font-medium text-slate-600">
                  মেয়াদ শেষ হচ্ছে
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#059669]">
                    <Users className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[10px] font-medium text-[#059669] tabular-nums">
                    আজ
                  </span>
                </div>
                <p className="mt-2 text-xl font-bold text-[#059669] tabular-nums">
                  ৩
                </p>
                <p className="text-[11px] font-medium text-slate-600">
                  আজকের রিফিল
                </p>
              </div>
            </div>

            {/* Mock WhatsApp Refill Row */}
            <div className="mt-3 rounded-2xl border border-[#E2E8F0] bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    মো. রহিম উদ্দিন
                  </p>
                  <p className="truncate text-[11px] text-slate-500 tabular-nums">
                    Comet 500mg • আজই রিফিল
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#059669] px-2.5 py-1.5 text-[11px] font-semibold text-white">
                  <MessageCircle className="h-3 w-3" />
                  <span>WhatsApp</span>
                </span>
              </div>
            </div>

            {/* Mock Expiry Alert Row */}
            <div className="mt-2.5 flex items-center justify-between rounded-2xl border border-amber-200/80 bg-amber-50/50 px-3 py-2.5">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Napa Extend 665mg
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  স্টক: ৮ পিস
                </p>
              </div>
              <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 tabular-nums">
                ৬ দিন বাকি
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
