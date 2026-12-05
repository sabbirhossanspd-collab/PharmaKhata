"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CreditCard,
  KeyRound,
  LogOut,
  MessageCircle,
  MessageSquareQuote,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
} from "lucide-react";
import { PharmaLogo } from "@/components/landing/PharmaLogo";
import { AddShopModal } from "@/components/admin/AddShopModal";
import { EditShopModal } from "@/components/admin/EditShopModal";
import { DeleteShopModal } from "@/components/admin/DeleteShopModal";
import { ResetPasswordModal } from "@/components/admin/ResetPasswordModal";
import { PaymentRequestsPanel } from "@/components/admin/PaymentRequestsPanel";
import {
  ReviewsModerationPanel,
  type AdminReviewRow,
} from "@/components/admin/ReviewsModerationPanel";
import {
  AdminAnalytics,
  type SiteVisitRow,
} from "@/components/admin/AdminAnalytics";
import { mapShopRow } from "@/context/PharmacyContext";
import {
  addDaysISO,
  diffDaysISO,
  formatBanglaDate,
  toLocalISODate,
} from "@/lib/dates";
import { buildPaymentReminderUrl, formatNumberBN } from "@/lib/format";
import { getPlanDurationDays, mapPaymentRequestRow } from "@/lib/payments";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { PaymentRequest, Shop } from "@/types/pharmacy";

type GateState = "loading" | "unauthenticated" | "forbidden" | "ready" | "error";
type AdminTab = "shops" | "payments" | "reviews";

/**
 * Super Admin panel gated strictly to role === 'super_admin' (profiles.role or app_metadata.role).
 */
export function AdminDashboard() {
  const [gate, setGate] = useState<GateState>("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>("");
  const [shops, setShops] = useState<Shop[]>([]);
  const [ownerEmails, setOwnerEmails] = useState<Record<string, string>>({});
  const [visits, setVisits] = useState<SiteVisitRow[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [paymentLoadError, setPaymentLoadError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [reviewsLoadError, setReviewsLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("shops");
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);
  const [todayISO, setTodayISO] = useState<string>("");
  const [query, setQuery] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [deletingShop, setDeletingShop] = useState<Shop | null>(null);
  const [resettingShop, setResettingShop] = useState<Shop | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyShopId, setBusyShopId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setTodayISO(toLocalISODate(new Date()));

    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setGate("unauthenticated");
        return;
      }

      setAdminEmail(user.email || "");

      let isAdmin = user.app_metadata?.role === "super_admin";
      if (!isAdmin) {
        const { data: profile, error: profErr } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profErr) throw profErr;
        isAdmin = profile?.role === "super_admin";
      }

      if (!isAdmin) {
        setGate("forbidden");
        return;
      }

      const [shopsRes, visitsRes, emailsRes, paymentsRes, reviewsRes] =
        await Promise.all([
          supabase
            .from("shops")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("site_visits")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(5000),
          supabase.functions.invoke<{ emails?: Record<string, string> }>(
            "admin-owner-ops",
            { body: { action: "list_emails" } }
          ),
          supabase
            .from("payment_requests")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(200),
          supabase
            .from("reviews")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(200),
        ]);

      if (shopsRes.error) throw shopsRes.error;
      if (visitsRes.error) throw visitsRes.error;

      setShops((shopsRes.data ?? []).map(mapShopRow));
      setVisits(visitsRes.data ?? []);
      if (emailsRes.data?.emails) {
        setOwnerEmails(emailsRes.data.emails);
      }
      if (paymentsRes.error) {
        setPaymentLoadError(paymentsRes.error.message);
        setPaymentRequests([]);
      } else {
        setPaymentLoadError(null);
        setPaymentRequests((paymentsRes.data ?? []).map(mapPaymentRequestRow));
      }
      if (reviewsRes.error) {
        setReviewsLoadError(reviewsRes.error.message);
        setReviews([]);
      } else {
        setReviewsLoadError(null);
        setReviews(reviewsRes.data ?? []);
      }
      setGate("ready");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "ড্যাশবোর্ড লোড করা যায়নি।"
      );
      setGate("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (active) await loadAdminData();
    };
    void run();

    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(() => {
        if (active) void loadAdminData();
      });
      return () => {
        active = false;
        subscription.unsubscribe();
      };
    } catch {
      return () => {
        active = false;
      };
    }
  }, [loadAdminData]);

  const showToast = (message: string) => {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const handleToggleActive = async (shop: Shop) => {
    const nextActive = !shop.isActive;
    setActionError(null);
    setBusyShopId(shop.id);
    setShops((prev) =>
      prev.map((s) => (s.id === shop.id ? { ...s, isActive: nextActive } : s))
    );

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("shops")
      .update({ is_active: nextActive })
      .eq("id", shop.id);

    setBusyShopId(null);

    if (error) {
      setShops((prev) =>
        prev.map((s) =>
          s.id === shop.id ? { ...s, isActive: shop.isActive } : s
        )
      );
      setActionError(error.message);
      return;
    }

    showToast(
      nextActive
        ? `${shop.shopName} অ্যাক্টিভ করা হয়েছে।`
        : `${shop.shopName} সাসপেন্ড করা হয়েছে।`
    );
  };

  const handleExtendSubscription = async (shop: Shop) => {
    const baseDate =
      shop.subscriptionEnd && shop.subscriptionEnd > todayISO
        ? shop.subscriptionEnd
        : todayISO;
    const nextEnd = addDaysISO(baseDate, 30);

    setActionError(null);
    setBusyShopId(shop.id);
    setShops((prev) =>
      prev.map((s) =>
        s.id === shop.id ? { ...s, subscriptionEnd: nextEnd } : s
      )
    );

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("shops")
      .update({ subscription_end: nextEnd })
      .eq("id", shop.id);

    setBusyShopId(null);

    if (error) {
      setShops((prev) =>
        prev.map((s) =>
          s.id === shop.id
            ? { ...s, subscriptionEnd: shop.subscriptionEnd }
            : s
        )
      );
      setActionError(error.message);
      return;
    }

    showToast(`${shop.shopName}-এর মেয়াদ +৩০ দিন বাড়ানো হয়েছে।`);
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setGate("unauthenticated");
  };

  const handleApprovePayment = async (request: PaymentRequest) => {
    const targetShop = shops.find((s) => s.id === request.shopId);
    if (!targetShop) {
      setActionError("সংশ্লিষ্ট ফার্মেসি পাওয়া যায়নি।");
      return;
    }

    const daysToAdd = getPlanDurationDays(request.planName);
    const baseDate =
      targetShop.subscriptionEnd && targetShop.subscriptionEnd > todayISO
        ? targetShop.subscriptionEnd
        : todayISO;
    const nextEnd = addDaysISO(baseDate, daysToAdd);

    setActionError(null);
    setBusyRequestId(request.id);

    const supabase = getSupabaseBrowserClient();
    const { data: updatedReq, error: reqErr } = await supabase
      .from("payment_requests")
      .update({ status: "approved" })
      .eq("id", request.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (reqErr || !updatedReq) {
      setBusyRequestId(null);
      setActionError(
        reqErr?.message || "রিকোয়েস্টটি ইতিমধ্যে প্রসেস করা হয়েছে।"
      );
      return;
    }

    const { error: shopErr } = await supabase
      .from("shops")
      .update({
        is_active: true,
        subscription_end: nextEnd,
        plan_type: request.planName,
      })
      .eq("id", targetShop.id);

    if (shopErr) {
      // Revert status so admin can retry cleanly
      await supabase
        .from("payment_requests")
        .update({ status: "pending" })
        .eq("id", request.id);
      setBusyRequestId(null);
      setActionError(shopErr.message);
      return;
    }

    setBusyRequestId(null);
    setPaymentRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: "approved" } : r))
    );
    setShops((prev) =>
      prev.map((s) =>
        s.id === targetShop.id
          ? {
              ...s,
              isActive: true,
              subscriptionEnd: nextEnd,
              planType: request.planName,
            }
          : s
      )
    );
    showToast(
      `${targetShop.shopName}-এর পেমেন্ট অ্যাপ্রুভ হয়েছে ও মেয়াদ +${formatNumberBN(daysToAdd)} দিন বাড়ানো হয়েছে।`
    );
  };

  const handleRejectPayment = async (request: PaymentRequest) => {
    setActionError(null);
    setBusyRequestId(request.id);

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("payment_requests")
      .update({ status: "rejected" })
      .eq("id", request.id)
      .eq("status", "pending");

    setBusyRequestId(null);

    if (error) {
      setActionError(error.message);
      return;
    }

    setPaymentRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: "rejected" } : r))
    );
    showToast(`TrxID ${request.trxId} রিজেক্ট করা হয়েছে।`);
  };

  const pendingPaymentsCount = useMemo(
    () => paymentRequests.filter((r) => r.status === "pending").length,
    [paymentRequests]
  );

  const pendingReviewsCount = useMemo(
    () => reviews.filter((r) => !r.is_approved).length,
    [reviews]
  );

  const filteredShops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? shops.filter((s) => {
          const email = (ownerEmails[s.ownerId] || "").toLowerCase();
          return (
            s.shopName.toLowerCase().includes(q) ||
            (s.phone || "").toLowerCase().includes(q) ||
            email.includes(q)
          );
        })
      : shops;
  }, [shops, ownerEmails, query]);

  if (gate === "loading") {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-6">
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="h-14 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (gate === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            Super Admin লগইন প্রয়োজন
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            অ্যাডমিন প্যানেল দেখতে হলে আপনার `super_admin` অ্যাকাউন্ট দিয়ে লগইন করুন।
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            লগইন পেজে যান
          </Link>
        </div>
      </div>
    );
  }

  if (gate === "forbidden") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            প্রবেশাধিকার সংরক্ষিত
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            এই পেজটি শুধুমাত্র <strong className="text-slate-800">Super Admin</strong> ব্যবহারকারীদের জন্য। ({adminEmail})
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/app"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              ফার্মেসি অ্যাপে ফিরে যান
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              অন্য অ্যাকাউন্টে লগইন করুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gate === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm"
        >
          <h1 className="text-base font-bold text-slate-900">
            তথ্য লোড করা যায়নি
          </h1>
          <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="mt-4 h-10 w-full rounded-xl bg-[#059669] text-xs font-semibold text-white"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <PharmaLogo href="/" />
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] sm:inline-flex">
              Super Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>নতুন ফার্মেসি</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="লগআউট"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
          >
            {actionError}
          </div>
        )}

        {toastMsg && (
          <div
            role="status"
            className="animate-tab-enter rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#059669]"
          >
            {toastMsg}
          </div>
        )}

        <AdminAnalytics shops={shops} visits={visits} todayISO={todayISO} />

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
              activeTab === "shops"
                ? "border-[#059669] bg-[#059669] text-white shadow-xs"
                : "border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Store className="h-4 w-4" />
            <span>ফার্মেসি তালিকা ({formatNumberBN(shops.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("payments")}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
              activeTab === "payments"
                ? "border-[#059669] bg-[#059669] text-white shadow-xs"
                : "border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CreditCard className="h-4 w-4" />
            <span>পেমেন্ট রিকোয়েস্ট</span>
            {pendingPaymentsCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                  activeTab === "payments"
                    ? "bg-white text-[#059669]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {formatNumberBN(pendingPaymentsCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
              activeTab === "reviews"
                ? "border-[#059669] bg-[#059669] text-white shadow-xs"
                : "border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <MessageSquareQuote className="h-4 w-4" />
            <span>রিভিউ ম্যানেজমেন্ট</span>
            {pendingReviewsCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                  activeTab === "reviews"
                    ? "bg-white text-[#059669]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {formatNumberBN(pendingReviewsCount)}
              </span>
            )}
          </button>
        </div>

        {activeTab === "payments" ? (
          <PaymentRequestsPanel
            requests={paymentRequests}
            shops={shops}
            ownerEmails={ownerEmails}
            busyRequestId={busyRequestId}
            loadError={paymentLoadError}
            onApprove={handleApprovePayment}
            onReject={handleRejectPayment}
          />
        ) : activeTab === "reviews" ? (
          <ReviewsModerationPanel
            reviews={reviews}
            loadError={reviewsLoadError}
            onReviewsChange={setReviews}
            onToast={showToast}
            onError={setActionError}
          />
        ) : (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                ফার্মেসি তালিকা ও সাবস্ক্রিপশন
              </h1>
              <p className="text-xs text-slate-500 tabular-nums">
                প্রদর্শিত: {formatNumberBN(filteredShops.length)}টি দোকান
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="দোকান, ফোন বা ইমেইল খুঁজুন..."
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {filteredShops.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              এখনো কোনো ডেটা যোগ করা হয়নি। নতুন ক্লায়েন্ট যোগ করতে &ldquo;+ নতুন ফার্মেসি&rdquo; চাপুন।
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">দোকানের নাম</th>
                      <th className="px-4 py-3.5">মালিকের ফোন</th>
                      <th className="px-4 py-3.5">সাবস্ক্রিপশন মেয়াদ</th>
                      <th className="px-4 py-3.5">স্ট্যাটাস</th>
                      <th className="px-6 py-3.5 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredShops.map((shop) => {
                      const daysLeft = diffDaysISO(
                        shop.subscriptionEnd,
                        todayISO
                      );
                      const isBusy = busyShopId === shop.id;
                      const ownerEmail = ownerEmails[shop.ownerId];
                      const formattedExpiry = formatBanglaDate(
                        shop.subscriptionEnd
                      );
                      const reminderUrl = shop.phone
                        ? buildPaymentReminderUrl(
                            shop.shopName,
                            shop.phone,
                            shop.countryCode,
                            formattedExpiry
                          )
                        : null;

                      return (
                        <tr
                          key={shop.id}
                          className="transition hover:bg-[#F8FAFC]/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-slate-900">
                                {shop.shopName}
                              </span>
                              <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                                {shop.currencySymbol}
                              </span>
                              {shop.planType === "trial" ? (
                                <span className="rounded-full border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
                                  ট্রায়াল
                                </span>
                              ) : (
                                <span className="rounded-full border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                                  {shop.planType === "yearly"
                                    ? "বাৎসরিক"
                                    : "মাসিক"}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {ownerEmail || "ইমেইল লোড হচ্ছে বা পাওয়া যায়নি"}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-xs font-medium text-slate-700 tabular-nums">
                            {shop.phone ? `+${shop.countryCode} ${shop.phone}` : "—"}
                          </td>

                          <td className="px-4 py-4">
                            <p className="text-xs font-medium text-slate-800 tabular-nums">
                              {formattedExpiry}
                            </p>
                            <p
                              className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                                daysLeft < 0
                                  ? "text-red-600"
                                  : daysLeft <= 7
                                    ? "text-amber-600"
                                    : "text-slate-400"
                              }`}
                            >
                              {daysLeft < 0
                                ? `${formatNumberBN(Math.abs(daysLeft))} দিন আগে শেষ`
                                : `${formatNumberBN(daysLeft)} দিন বাকি`}
                            </p>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                shop.isActive
                                  ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                                  : "border-red-200 bg-red-50 text-red-700"
                              }`}
                            >
                              {shop.isActive ? "অ্যাক্টিভ" : "সাসপেন্ডেড"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              {reminderUrl ? (
                                <a
                                  href={reminderUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp পেমেন্ট রিমাইন্ডার পাঠান"
                                  aria-label={`${shop.shopName} WhatsApp রিমাইন্ডার`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-[#059669] transition hover:bg-[#059669] hover:text-white active:scale-95"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  title="ফোন নম্বর নেই"
                                  aria-label="ফোন নম্বর নেই"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-slate-50 text-slate-300 cursor-not-allowed"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </button>
                              )}

                              <button
                                type="button"
                                title="পাসওয়ার্ড রিসেট"
                                aria-label={`${shop.shopName} পাসওয়ার্ড রিসেট`}
                                onClick={() => setResettingShop(shop)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                title="এডিট করুন"
                                aria-label={`${shop.shopName} এডিট`}
                                onClick={() => setEditingShop(shop)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleExtendSubscription(shop)
                                }
                                title="মেয়াদ বাড়ান (+৩০ দিন)"
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 disabled:opacity-50"
                              >
                                <CalendarPlus className="h-3.5 w-3.5 text-[#059669]" />
                                <span>+৩০ দিন</span>
                              </button>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={shop.isActive}
                                aria-label={`${shop.shopName} স্ট্যাটাস পরিবর্তন`}
                                disabled={isBusy}
                                onClick={() => void handleToggleActive(shop)}
                                className={`relative mx-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] disabled:opacity-50 ${
                                  shop.isActive
                                    ? "bg-[#059669]"
                                    : "bg-slate-300"
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                                    shop.isActive
                                      ? "translate-x-5"
                                      : "translate-x-0"
                                  }`}
                                />
                              </button>

                              <button
                                type="button"
                                title="মুছে ফেলুন"
                                aria-label={`${shop.shopName} মুছে ফেলুন`}
                                onClick={() => setDeletingShop(shop)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="divide-y divide-[#E2E8F0] md:hidden">
                {filteredShops.map((shop) => {
                  const daysLeft = diffDaysISO(shop.subscriptionEnd, todayISO);
                  const isBusy = busyShopId === shop.id;
                  const ownerEmail = ownerEmails[shop.ownerId];
                  const formattedExpiry = formatBanglaDate(
                    shop.subscriptionEnd
                  );
                  const reminderUrl = shop.phone
                    ? buildPaymentReminderUrl(
                        shop.shopName,
                        shop.phone,
                        shop.countryCode,
                        formattedExpiry
                      )
                    : null;

                  return (
                    <div key={shop.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="truncate text-sm font-semibold text-slate-900">
                              {shop.shopName}
                            </h3>
                            <span className="shrink-0 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {shop.currencySymbol}
                            </span>
                            {shop.planType === "trial" ? (
                              <span className="shrink-0 rounded-full border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
                                ট্রায়াল
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                                {shop.planType === "yearly"
                                  ? "বাৎসরিক"
                                  : "মাসিক"}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {ownerEmail || "ইমেইল পাওয়া যায়নি"}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            ফোন:{" "}
                            {shop.phone ? `+${shop.countryCode} ${shop.phone}` : "—"}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            shop.isActive
                              ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          {shop.isActive ? "অ্যাক্টিভ" : "সাসপেন্ডেড"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs tabular-nums">
                        <span className="text-slate-600">
                          মেয়াদ: {formattedExpiry}
                        </span>
                        <span
                          className={`font-semibold ${
                            daysLeft < 0
                              ? "text-red-600"
                              : daysLeft <= 7
                                ? "text-amber-600"
                                : "text-slate-500"
                          }`}
                        >
                          {daysLeft < 0
                            ? `${formatNumberBN(Math.abs(daysLeft))} দিন আগে শেষ`
                            : `${formatNumberBN(daysLeft)} দিন বাকি`}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          {reminderUrl ? (
                            <a
                              href={reminderUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${shop.shopName} WhatsApp রিমাইন্ডার`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#059669]"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              aria-label="ফোন নম্বর নেই"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-slate-50 text-slate-300"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label={`${shop.shopName} পাসওয়ার্ড রিসেট`}
                            onClick={() => setResettingShop(shop)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-slate-600"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            aria-label={`${shop.shopName} এডিট`}
                            onClick={() => setEditingShop(shop)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-slate-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            aria-label={`${shop.shopName} মুছে ফেলুন`}
                            onClick={() => setDeletingShop(shop)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleExtendSubscription(shop)}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-slate-700 active:scale-[0.98] disabled:opacity-50"
                          >
                            <CalendarPlus className="h-3.5 w-3.5 text-[#059669]" />
                            <span>+৩০ দিন</span>
                          </button>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={shop.isActive}
                            aria-label={`${shop.shopName} স্ট্যাটাস পরিবর্তন`}
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(shop)}
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors disabled:opacity-50 ${
                              shop.isActive ? "bg-[#059669]" : "bg-slate-300"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-xs transition-transform ${
                                shop.isActive ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
        )}
      </main>

      <AddShopModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={(newShop, email) => {
          setShops((prev) => [newShop, ...prev]);
          setOwnerEmails((prev) => ({ ...prev, [newShop.ownerId]: email }));
          showToast(`${newShop.shopName} সফলভাবে যুক্ত হয়েছে।`);
        }}
      />

      {editingShop && (
        <EditShopModal
          key={editingShop.id}
          shop={editingShop}
          open={Boolean(editingShop)}
          onClose={() => setEditingShop(null)}
          onUpdated={(updated) => {
            setShops((prev) =>
              prev.map((s) => (s.id === updated.id ? updated : s))
            );
            showToast(`${updated.shopName}-এর তথ্য আপডেট করা হয়েছে।`);
          }}
        />
      )}

      {deletingShop && (
        <DeleteShopModal
          key={deletingShop.id}
          shop={deletingShop}
          open={Boolean(deletingShop)}
          onClose={() => setDeletingShop(null)}
          onDeleted={(deletedId) => {
            setShops((prev) => prev.filter((s) => s.id !== deletedId));
            showToast(`${deletingShop.shopName} স্থায়ীভাবে মুছে ফেলা হয়েছে।`);
          }}
        />
      )}

      {resettingShop && (
        <ResetPasswordModal
          key={resettingShop.id}
          shop={resettingShop}
          ownerEmail={ownerEmails[resettingShop.ownerId]}
          open={Boolean(resettingShop)}
          onClose={() => setResettingShop(null)}
          onSuccess={(msg) => showToast(msg)}
        />
      )}
    </div>
  );
}
