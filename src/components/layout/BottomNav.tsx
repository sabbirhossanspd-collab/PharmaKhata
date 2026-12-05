"use client";

import type { ComponentType } from "react";
import { Home, Pill, Users, Wallet } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { NAV_TABS, type TabId } from "@/types/navigation";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TAB_ICONS: Record<
  TabId,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  home: Home,
  medicines: Pill,
  patients: Users,
  accounts: Wallet,
};

const EN_LABELS: Record<TabId, string> = {
  home: "Home",
  medicines: "Medicines",
  patients: "Patients",
  accounts: "Accounts",
};

/**
 * Refined 4-tab bottom navigation with crisp strokeWidth={1.75} icons,
 * generous >=44px tap targets, subtle emerald indicator pill, and safe-area padding.
 */
export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { shop } = usePharmacy();
  const isEn = shop?.language === "en";

  return (
    <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:border-x sm:border-[#E2E8F0]">
      <nav
        aria-label={isEn ? "Main Navigation" : "প্রধান নেভিগেশন"}
        className="grid h-16 grid-cols-4 px-1"
      >
        {NAV_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;
          const label = isEn ? EN_LABELS[tab.id] : tab.label;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#059669] ${
                isActive
                  ? "text-[#059669]"
                  : "text-[#64748B] hover:text-slate-900"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150 ${
                  isActive
                    ? "bg-[#ECFDF5]"
                    : "group-hover:bg-slate-100/80"
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px] transition-transform duration-150 group-active:scale-90"
                  strokeWidth={1.75}
                />
              </span>
              <span
                className={`text-[11px] leading-none tracking-tight ${
                  isActive ? "font-semibold" : "font-medium"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
