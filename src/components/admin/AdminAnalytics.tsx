"use client";

import { useMemo } from "react";
import {
  Activity,
  Building2,
  Eye,
  Globe,
  Monitor,
  Smartphone,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { addDaysISO, formatBanglaDate, toLocalISODate } from "@/lib/dates";
import { formatNumberBN } from "@/lib/format";
import type { Database } from "@/types/database";
import type { Shop } from "@/types/pharmacy";

export type SiteVisitRow = Database["public"]["Tables"]["site_visits"]["Row"];

interface AdminAnalyticsProps {
  shops: Shop[];
  visits: SiteVisitRow[];
  todayISO: string;
}

function toLocalDay(isoTimestamp: string): string {
  try {
    return toLocalISODate(new Date(isoTimestamp));
  } catch {
    return isoTimestamp.slice(0, 10);
  }
}

function formatShortDayBN(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
    }).format(new Date(y, (m || 1) - 1, d || 1));
  } catch {
    return isoDate.slice(5);
  }
}

/**
 * Super Admin visitor & conversion analytics (KPIs, 7-day trend, device split, referrers, recent signups).
 */
export function AdminAnalytics({
  shops,
  visits,
  todayISO,
}: AdminAnalyticsProps) {
  const analytics = useMemo(() => {
    const allSessions = new Set<string>();
    const todaySessions = new Set<string>();
    const mobileSessions = new Set<string>();
    const desktopSessions = new Set<string>();
    const referrerSessions = new Map<string, Set<string>>();
    const dailyVisitorMap = new Map<string, Set<string>>();

    for (const visit of visits) {
      allSessions.add(visit.session_id);
      const day = toLocalDay(visit.created_at);

      if (day === todayISO) {
        todaySessions.add(visit.session_id);
      }

      if (visit.device_type === "mobile") {
        mobileSessions.add(visit.session_id);
      } else {
        desktopSessions.add(visit.session_id);
      }

      const refKey = (visit.referrer || "direct").trim() || "direct";
      let refSet = referrerSessions.get(refKey);
      if (!refSet) {
        refSet = new Set<string>();
        referrerSessions.set(refKey, refSet);
      }
      refSet.add(visit.session_id);

      let daySet = dailyVisitorMap.get(day);
      if (!daySet) {
        daySet = new Set<string>();
        dailyVisitorMap.set(day, daySet);
      }
      daySet.add(visit.session_id);
    }

    const dailySignupMap = new Map<string, number>();
    for (const shop of shops) {
      const day = toLocalDay(shop.createdAt);
      dailySignupMap.set(day, (dailySignupMap.get(day) ?? 0) + 1);
    }

    const last7Days = Array.from({ length: 7 }, (_, idx) => {
      const date = addDaysISO(todayISO, idx - 6);
      return {
        date,
        label: formatShortDayBN(date),
        visitors: dailyVisitorMap.get(date)?.size ?? 0,
        signups: dailySignupMap.get(date) ?? 0,
      };
    });

    const maxTrendValue = Math.max(
      1,
      ...last7Days.map((d) => Math.max(d.visitors, d.signups))
    );

    const uniqueTotal = allSessions.size;
    const uniqueToday = todaySessions.size;
    const totalShops = shops.length;
    const activeShops = shops.filter((s) => s.isActive).length;
    const suspendedShops = totalShops - activeShops;
    const conversionRate =
      uniqueTotal > 0 ? ((totalShops / uniqueTotal) * 100).toFixed(1) : "0.0";

    const mobileCount = mobileSessions.size;
    const desktopCount = desktopSessions.size;
    const deviceTotal = mobileCount + desktopCount;
    const mobilePct =
      deviceTotal > 0 ? Math.round((mobileCount / deviceTotal) * 100) : 0;
    const desktopPct = deviceTotal > 0 ? 100 - mobilePct : 0;

    const topReferrers = Array.from(referrerSessions.entries())
      .map(([source, set]) => ({
        source: source === "direct" ? "Direct / সরাসরি" : source,
        count: set.size,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recentSignups = [...shops]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);

    return {
      uniqueTotal,
      uniqueToday,
      totalShops,
      activeShops,
      suspendedShops,
      conversionRate,
      last7Days,
      maxTrendValue,
      mobileCount,
      desktopCount,
      mobilePct,
      desktopPct,
      topReferrers,
      recentSignups,
    };
  }, [shops, visits, todayISO]);

  return (
    <div className="space-y-6">
      {/* Top 4 Analytics KPI Cards */}
      <section
        aria-label="ভিজিটর ও কনভার্সন সারসংক্ষেপ"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4"
      >
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              মোট ভিজিটর
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#059669] tabular-nums">
              আজ: {formatNumberBN(analytics.uniqueToday)}
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatNumberBN(analytics.uniqueTotal)}
            </p>
            <Eye className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            ইউনিক সেশন (অল-টাইম)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              মোট ইউজার / ফার্মেসি
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Building2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatNumberBN(analytics.totalShops)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">নিবন্ধিত ফার্মেসি</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              অ্যাক্টিভ বনাম সাসপেন্ডেড
            </span>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-[#059669]">
              {formatNumberBN(analytics.activeShops)}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xl font-bold text-red-600">
              {formatNumberBN(analytics.suspendedShops)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            অ্যাক্টিভ শপ / সাসপেন্ডেড শপ
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              কনভার্সন রেট
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#059669]">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
            {analytics.conversionRate}%
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            সাইনআপ ÷ ইউনিক ভিজিটর
          </p>
        </div>
      </section>

      {/* 7-Day Trend Chart */}
      <section
        aria-label="গত ৭ দিনের ট্রেন্ড"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              গত ৭ দিনের ট্রেন্ড (ভিজিটর বনাম নতুন সাইনআপ)
            </h2>
            <p className="text-xs text-slate-500">
              দৈনিক ইউনিক ভিজিটর এবং নিবন্ধিত ফার্মেসি তুলনা
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#059669]" />
              ভিজিটর
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
              নতুন সাইনআপ
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 items-end gap-2 pt-6 sm:gap-4">
          {analytics.last7Days.map((day) => {
            const visitorHeight = Math.max(
              day.visitors > 0 ? 12 : 4,
              Math.round((day.visitors / analytics.maxTrendValue) * 100)
            );
            const signupHeight = Math.max(
              day.signups > 0 ? 12 : 4,
              Math.round((day.signups / analytics.maxTrendValue) * 100)
            );

            return (
              <div
                key={day.date}
                className="flex flex-col items-center gap-2 text-center"
              >
                <div className="flex h-36 w-full items-end justify-center gap-1 pt-4 sm:gap-1.5">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold text-[#059669] tabular-nums">
                      {formatNumberBN(day.visitors)}
                    </span>
                    <div
                      style={{ height: `${visitorHeight}px` }}
                      className="w-3 rounded-t-md bg-[#059669] transition-all sm:w-4"
                      title={`${day.label}: ${day.visitors} ভিজিটর`}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold text-amber-600 tabular-nums">
                      {formatNumberBN(day.signups)}
                    </span>
                    <div
                      style={{ height: `${signupHeight}px` }}
                      className="w-3 rounded-t-md bg-amber-500 transition-all sm:w-4"
                      title={`${day.label}: ${day.signups} সাইনআপ`}
                    />
                  </div>
                </div>
                <span className="text-[10px] font-medium text-slate-500 tabular-nums sm:text-[11px]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Breakdown: Devices, Top Referrers, Recent Signups */}
      <section
        aria-label="ভিজিটর বিশ্লেষণ ও সাম্প্রতিক সাইনআপ"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {/* Mobile vs Desktop */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <h3 className="text-sm font-semibold text-slate-900">
            ডিভাইস ব্যবহার
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            মোবাইল বনাম ডেস্কটপ ভিজিটর
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <Smartphone className="h-3.5 w-3.5 text-[#059669]" />
                  মোবাইল
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatNumberBN(analytics.mobileCount)} ({formatNumberBN(analytics.mobilePct)}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{ width: `${analytics.mobilePct}%` }}
                  className="h-full rounded-full bg-[#059669]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <Monitor className="h-3.5 w-3.5 text-slate-500" />
                  ডেস্কটপ
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatNumberBN(analytics.desktopCount)} ({formatNumberBN(analytics.desktopPct)}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{ width: `${analytics.desktopPct}%` }}
                  className="h-full rounded-full bg-slate-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Top Referrers */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                শীর্ষ রেফারার
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                কোন উৎস থেকে ভিজিটর আসছে
              </p>
            </div>
            <Globe className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-4 space-y-2">
            {analytics.topReferrers.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                এখনো কোনো ভিজিটর ডেটা নেই
              </p>
            ) : (
              analytics.topReferrers.map((ref) => (
                <div
                  key={ref.source}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-700">
                    {ref.source}
                  </span>
                  <span className="shrink-0 font-semibold text-[#059669] tabular-nums">
                    {formatNumberBN(ref.count)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Signups */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                সাম্প্রতিক সাইনআপ
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                সর্বশেষ নিবন্ধিত ফার্মেসি
              </p>
            </div>
            <UserPlus className="h-4 w-4 text-[#059669]" />
          </div>

          <div className="mt-4 space-y-2">
            {analytics.recentSignups.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                এখনো কোনো ফার্মেসি সাইনআপ হয়নি
              </p>
            ) : (
              analytics.recentSignups.map((shop) => (
                <div
                  key={shop.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        shop.isActive ? "bg-[#059669]" : "bg-red-500"
                      }`}
                    />
                    <span className="truncate font-semibold text-slate-800">
                      {shop.shopName}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500 tabular-nums">
                    {formatBanglaDate(toLocalDay(shop.createdAt))}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
