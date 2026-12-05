"use client";

import { useState, type ReactNode } from "react";
import type { TabId } from "@/types/navigation";
import { PharmacyProvider } from "@/context/PharmacyContext";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { HomeView } from "@/components/views/HomeView";
import { MedicinesView } from "@/components/views/MedicinesView";
import { PatientsView } from "@/components/views/PatientsView";
import { AccountsView } from "@/components/views/AccountsView";

/**
 * Mobile-first centered PWA shell with PharmacyProvider, sticky header, tab views, and fixed bottom bar.
 */
export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabId>("home");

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
    <PharmacyProvider>
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#F8FAFC] sm:border-x sm:border-[#E2E8F0] sm:shadow-[0_0_40px_-15px_rgba(15,23,42,0.08)]">
        <Header />

        <main className="flex-1 px-4 pb-24 pt-5">
          <div key={activeTab} className="animate-tab-enter">
            {renderView()}
          </div>
        </main>

        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </PharmacyProvider>
  );
}
