"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const { authStatus, errorMessage, shop, signOut, refreshData } =
    usePharmacy();

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  if (authStatus === "loading" || authStatus === "unauthenticated") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0]">
        <div className="h-14 border-b border-[#E2E8F0] bg-white px-4 flex items-center justify-between">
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
        <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            সংযোগে সমস্যা হয়েছে
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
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

  if (shop && !shop.isActive) {
    return <SubscriptionLockScreen shop={shop} onSignOut={signOut} />;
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
        <div key={activeTab} className="animate-tab-enter">
          {renderView()}
        </div>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

/**
 * Mobile-first centered PWA shell with Supabase Auth, subscription guard, and 4-tab views.
 */
export function AppShell() {
  return (
    <PharmacyProvider>
      <AppShellContent />
    </PharmacyProvider>
  );
}
