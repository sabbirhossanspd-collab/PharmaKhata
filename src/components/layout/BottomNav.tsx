"use client";

import type { ComponentType } from "react";
import { Home, Pill, Users, Wallet } from "lucide-react";
import { NAV_TABS, type TabId } from "@/types/navigation";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TAB_ICONS: Record<TabId, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  home: Home,
  medicines: Pill,
  patients: Users,
  accounts: Wallet,
};

/**
 * Fixed mobile-first bottom navigation bar constrained to the centered app frame.
 */
export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-[#E2E8F0] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:border-x sm:border-[#E2E8F0]">
      <nav aria-label="প্রধান নেভিগেশন" className="grid h-16 grid-cols-4">
        {NAV_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`group flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#059669] ${
                isActive
                  ? "text-[#059669]"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                  isActive
                    ? "bg-emerald-50"
                    : "group-hover:bg-slate-100/80"
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px] transition-transform duration-200 group-active:scale-90"
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
              </span>
              <span
                className={`text-[11px] leading-none tracking-normal ${
                  isActive ? "font-semibold" : "font-medium"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
