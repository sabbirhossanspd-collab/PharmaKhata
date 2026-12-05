import Link from "next/link";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { PharmaLogo } from "./PharmaLogo";

/**
 * Sticky landing page navigation bar with logo, login link, and PWA install trigger.
 */
export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/90 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <PharmaLogo subtitle="ফার্মেসি ম্যানেজমেন্ট" />

        <nav
          aria-label="প্রাথমিক নেভিগেশন"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          <a href="#features" className="transition hover:text-slate-900">
            বৈশিষ্ট্য
          </a>
          <a href="#pricing" className="transition hover:text-slate-900">
            প্যাকেজ
          </a>
          <a href="#reviews" className="transition hover:text-slate-900">
            মতামত
          </a>
          <Link href="/app" className="transition hover:text-[#059669]">
            লাইভ ডেমো
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            লগইন
          </Link>

          <InstallAppButton variant="nav" label="অ্যাপ ডাউনলোড" />
        </div>
      </div>
    </header>
  );
}
