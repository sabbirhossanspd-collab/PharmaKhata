"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, CreditCard, X } from "lucide-react";
import type { TabId } from "@/types/navigation";
import { PharmacyProvider, usePharmacy } from "@/context/PharmacyContext";
import { diffDaysISO } from "@/lib/dates";
import { formatNumberLocale } from "@/lib/format";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { TrialWelcomeModal } from "./TrialWelcomeModal";
import { HomeView } from "@/components/views/HomeView";
import { MedicinesView } from "@/components/views/MedicinesView";
import { PatientsView } from "@/components/views/PatientsView";
import { AccountsView } from "@/components/views/AccountsView";

function AppShellContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const {
    authStatus,
    errorMessage,
    mutationError,
    clearMutationError,
    todayISO,
    shop,
    refreshData,
  } = usePharmacy();

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";

  const daysRemaining =
    shop && todayISO && shop.subscriptionEnd
      ? diffDaysISO(shop.subscriptionEnd, todayISO)
      : 0;

  const isExpiredOrSuspended = Boolean(
    shop && (!shop.isActive || (todayISO && daysRemaining <= 0))
  );

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/login");
    } else if (authStatus === "ready" && isExpiredOrSuspended) {
      router.replace("/payment");
    }
  }, [authStatus, isExpiredOrSuspended, router]);

  useEffect(() => {
    if (
      authStatus !== "ready" ||
      !shop ||
      shop.planType !== "trial" ||
      daysRemaining <= 0
    ) {
      return;
    }

    const storageKey = `pharmakhata_trial_welcome_${shop.id}`;
    const timer = setTimeout(() => {
      try {
        if (!window.localStorage.getItem(storageKey)) {
          setWelcomeOpen(true);
        }
      } catch {
        // Ignore storage restrictions
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [authStatus, shop, daysRemaining]);

  const dismissWelcome = () => {
    setWelcomeOpen(false);
    if (!shop) return;
    try {
      window.localStorage.setItem(`pharmakhata_trial_welcome_${shop.id}`, "1");
    } catch {
      // Ignore storage restrictions
    }
  };

  if (authStatus === "loading" || authStatus === "unauthenticated") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0]">
        <div className="flex h-14 items-center justify-between border-b border-slate-200/80 bg-white px-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-28 animate-pulse rounded-md bg-slate-200/80" />
            <div className="h-4 w-6 animate-pulse rounded-md bg-slate-100" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-12 animate-pulse rounded-full bg-slate-100" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
        <div className="flex-1 space-y-5 px-4 pt-5">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-4"
              >
                <div className="h-8 w-8 rounded-xl bg-slate-100" />
                <div className="mt-4 h-5 w-14 rounded bg-slate-200/70" />
                <div className="mt-2 h-3 w-20 rounded bg-slate-100" />
              </div>
            ))}
          </div>
          <div className="h-40 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          <div className="h-32 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (authStatus === "error") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center bg-[#F8FAFC] px-5 py-10 sm:border-x sm:border-[#E2E8F0]">
        <div
          role="alert"
          className="w-full rounded-2xl border border-red-200 bg-white p-6 text-center"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Supabase সংযোগে ত্রুটি হয়েছে
          </h2>
          <p className="mt-2 rounded-xl border border-red-200 bg-[#FEF2F2] px-3 py-2 text-xs leading-relaxed text-[#DC2626] break-words">
            {errorMessage || "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void refreshData()}
              className="h-10 w-full rounded-xl bg-[#059669] text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              আবার চেষ্টা করুন
            </button>
            <Link
              href="/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              লগইন পেজে যান
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isExpiredOrSuspended) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center bg-[#F8FAFC] px-5 py-10 sm:border-x sm:border-[#E2E8F0]">
        <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
            <CreditCard className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {isEn
              ? "Redirecting to Subscription Payment..."
              : "পেমেন্ট পেজে নেওয়া হচ্ছে..."}
          </p>
          <Link
            href="/payment"
            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#059669] text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            {isEn ? "Go to Payment" : "পেমেন্ট পেজে যান"}
          </Link>
        </div>
      </div>
    );
  }

  const showTrialBanner = Boolean(
    shop && shop.planType === "trial" && daysRemaining > 0
  );
  const isTrialWarning = daysRemaining <= 5;

  const renderView = (): ReactNode => {
    switch (activeTab) {
      case "home":
        return <HomeView onNavigateTab={setActiveTab} />;
      case "medicines":
        return <MedicinesView />;
      case "patients":
        return <PatientsView />;
      case "accounts":
        return <AccountsView />;
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0]">
      <Header />

      {showTrialBanner && (
        <div
          className={`flex items-center justify-between gap-2 border-b px-4 py-2 text-xs ${
            isTrialWarning
              ? "border-amber-200/80 bg-[#FFFBEB] text-[#D97706]"
              : "border-emerald-200/70 bg-[#ECFDF5]/80 text-[#059669]"
          }`}
        >
          <div className="flex min-w-0 items-center gap-1.5 font-semibold tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {isEn
                ? `Free Trial: ${formatNumberLocale(daysRemaining, lang)} days left`
                : `ফ্রি ট্রায়াল: ${formatNumberLocale(daysRemaining, lang)} দিন বাকি`}
            </span>
          </div>
          <Link
            href="/payment"
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
              isTrialWarning
                ? "bg-[#D97706] text-white hover:bg-amber-700"
                : "bg-[#059669] text-white hover:bg-emerald-700"
            }`}
          >
            {isEn ? "Pay / Upgrade" : "পেমেন্ট / আপগ্রেড"}
          </Link>
        </div>
      )}

      <main className="flex-1 px-4 pb-24 pt-5">
        {mutationError && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-2 rounded-2xl border border-red-200/80 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span className="break-words">{mutationError}</span>
            </div>
            <button
              type="button"
              onClick={clearMutationError}
              aria-label="Close alert"
              className="shrink-0 rounded-lg p-1 text-[#DC2626] hover:bg-red-100/70"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div key={activeTab} className="animate-tab-enter">
          {renderView()}
        </div>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {shop && (
        <TrialWelcomeModal
          open={welcomeOpen}
          onDismiss={dismissWelcome}
          daysRemaining={daysRemaining}
          shopName={shop.shopName}
          lang={lang}
        />
      )}
    </div>
  );
}

/**
 * Mobile-first centered PWA shell with Supabase Auth, 30-day trial banner/welcome modal,
 * expiry redirect to /payment, error banner, and 4-tab views.
 */
export function AppShell() {
  return (
    <PharmacyProvider>
      <AppShellContent />
    </PharmacyProvider>
  );
}
