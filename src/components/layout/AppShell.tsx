"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, X } from "lucide-react";
import type { TabId } from "@/types/navigation";
import { PharmacyProvider, usePharmacy } from "@/context/PharmacyContext";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { SubscriptionLockScreen } from "./SubscriptionLockScreen";
import { HomeView } from "@/components/views/HomeView";
import { MedicinesView } from "@/components/views/MedicinesView";
import { PatientsView } from "@/components/views/PatientsView";
import { AccountsView } from "@/components/views/AccountsView";

function AppShellContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const {
    authStatus,
    errorMessage,
    mutationError,
    clearMutationError,
    todayISO,
    shop,
    signOut,
    refreshData,
  } = usePharmacy();

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  if (authStatus === "loading" || authStatus === "unauthenticated") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0]">
        <div className="flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4">
          <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
        </div>
        <div className="flex-1 space-y-4 px-4 pt-5">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
              />
            ))}
          </div>
          <div className="h-44 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (authStatus === "error") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center bg-[#F8FAFC] px-5 py-10 sm:border-x sm:border-[#E2E8F0]">
        <div
          role="alert"
          className="w-full rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Supabase সংযোগে ত্রুটি হয়েছে
          </h2>
          <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700 break-words">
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

  const isExpired = Boolean(
    shop &&
      todayISO &&
      shop.subscriptionEnd &&
      shop.subscriptionEnd < todayISO
  );

  if (shop && (!shop.isActive || isExpired)) {
    return (
      <SubscriptionLockScreen
        shop={shop}
        isExpired={isExpired}
        onSignOut={signOut}
      />
    );
  }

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
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0] sm:shadow-[0_0_40px_-15px_rgba(15,23,42,0.08)]">
      <Header />

      <main className="flex-1 px-4 pb-24 pt-5">
        {mutationError && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span className="break-words">{mutationError}</span>
            </div>
            <button
              type="button"
              onClick={clearMutationError}
              aria-label="ত্রুটি বার্তা বন্ধ করুন"
              className="shrink-0 rounded p-0.5 text-red-600 hover:bg-red-100"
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
    </div>
  );
}

/**
 * Mobile-first centered PWA shell with Supabase Auth, subscription guard, error banner, and 4-tab views.
 */
export function AppShell() {
  return (
    <PharmacyProvider>
      <AppShellContent />
    </PharmacyProvider>
  );
}
