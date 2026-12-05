"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Languages,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PharmaLogo } from "@/components/landing/PharmaLogo";
import { mapShopRow } from "@/context/PharmacyContext";
import { diffDaysISO, formatBanglaDate, toLocalISODate } from "@/lib/dates";
import { buildAdminWhatsAppUrl, formatCurrency } from "@/lib/format";
import {
  getCurrencyPricingTier,
  getMethodsForCurrency,
  getPlanAmount,
  isIndiaCurrency,
  mapPaymentRequestRow,
  PAYMENT_CONFIG,
  YEARLY_PLUS_FEATURES,
} from "@/lib/payments";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AppLanguage,
  PaymentMethod,
  PaymentPlanName,
  PaymentRequest,
  Shop,
} from "@/types/pharmacy";

type LoadState = "loading" | "unauthenticated" | "ready" | "error";

const COPY = {
  bn: {
    backToApp: "অ্যাপে ফিরুন",
    title: "সাবস্ক্রিপশন রিনিউ ও পেমেন্ট",
    subtitle:
      "আপনার ফার্মেসির অ্যাক্সেস সচল রাখতে মাসিক বা বাৎসরিক প্যাকেজ বেছে নিয়ে পেমেন্ট সম্পন্ন করুন।",
    loginRequired: "পেমেন্ট পেজ দেখতে লগইন করুন",
    loginDesc:
      "আপনার ফার্মেসি অ্যাকাউন্টে লগইন করে সাবস্ক্রিপশন রিনিউ করুন।",
    loginBtn: "লগইন পেজে যান",
    loadError: "তথ্য লোড করা যায়নি",
    retry: "আবার চেষ্টা করুন",
    noShopTitle: "কোনো ফার্মেসি পাওয়া যায়নি",
    noShopDesc:
      "অনুগ্রহ করে প্রথমে অ্যাপে প্রবেশ করে আপনার দোকানের প্রোফাইল তৈরি করুন।",
    openApp: "অ্যাপ খুলুন",
    shopStatusActive: "সচল (Active)",
    shopStatusSuspended: "স্থগিত (Suspended)",
    shopStatusExpired: "মেয়াদোত্তীর্ণ (Expired)",
    expiryLabel: "বর্তমান মেয়াদ:",
    pendingTitle: "ভেরিফিকেশনের অপেক্ষায় আছে (Pending)",
    pendingDesc:
      "আপনার পেমেন্ট তথ্য আমরা পেয়েছি। অ্যাডমিন TrxID যাচাই করলেই আপনার সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে চালু/নবায়ন হবে।",
    notifyWhatsapp: "দ্রুত অ্যাপ্রুভালের জন্য WhatsApp-এ জানান",
    step1Title: "১. প্যাকেজ নির্বাচন করুন",
    monthlyLabel: "মাসিক প্ল্যান",
    monthlyBadge: "৫০% ছাড়",
    monthlyDuration: "৩০ দিন মেয়াদ",
    monthlySub: "প্রতি মাসে সহজ রিনিউ ও সব মূল ফিচার",
    yearlyLabel: "বাৎসরিক প্ল্যান",
    yearlyDuration: "৩৬৫ দিন মেয়াদ",
    bestValue: "সেরা অফার",
    step2Title: "২. পেমেন্ট পাঠানোর নির্দেশনা",
    bdInstructionsTitle: "বাংলাদেশ (৳) — bKash / Nagad Send Money",
    bdStep1: "আপনার বিকাশ (bKash) বা নগদ (Nagad) অ্যাপ থেকে 'Send Money' করুন।",
    bdStep2: "টাকা পাঠানোর পর পাওয়া Transaction ID (TrxID) নিচের ফর্মে দিন।",
    inInstructionsTitle: "ভারত (₹) — UPI পেমেন্ট",
    inStep1: "GPay, PhonePe, Paytm বা যেকোনো UPI অ্যাপ থেকে নিচের UPI ID-তে পেমেন্ট করুন।",
    inStep2: "পেমেন্ট সফল হলে UPI Ref / Transaction ID নিচের ফর্মে জমা দিন।",
    bankLabel: "ব্যাংক ট্রান্সফার তথ্য",
    bkashLabel: "bKash (Personal)",
    nagadLabel: "Nagad (Personal)",
    upiLabel: "UPI ID",
    copy: "কপি",
    copied: "কপি হয়েছে",
    payableAmount: "মোট পরিশোধযোগ্য:",
    step3Title: "৩. পেমেন্ট তথ্য জমা দিন",
    methodLabel: "পেমেন্ট মাধ্যম *",
    senderLabelBD: "যে নম্বর থেকে টাকা পাঠিয়েছেন *",
    senderPlaceholderBD: "যেমন: 017XXXXXXXX",
    senderLabelIN: "আপনার UPI ID / ফোন নম্বর *",
    senderPlaceholderIN: "যেমন: name@okicici বা 98XXXXXXXX",
    trxLabel: "Transaction ID (TrxID) *",
    trxPlaceholder: "যেমন: BKA8X92K1M বা 432187654321",
    submitBtn: "পেমেন্ট ভেরিফিকেশনের জন্য পাঠান",
    submitting: "জমা হচ্ছে...",
    submitSuccess:
      "আপনার পেমেন্ট রিকোয়েস্ট জমা হয়েছে! ভেরিফিকেশনের অপেক্ষায় আছে (Pending)।",
    historyTitle: "পেমেন্ট রিকোয়েস্ট ইতিহাস",
    statusPending: "অপেক্ষমান (Pending)",
    statusApproved: "অনুমোদিত (Approved)",
    statusRejected: "বাতিল (Rejected)",
    planMonthly: "মাসিক (৩০ দিন)",
    planYearly: "বাৎসরিক (৩৬৫ দিন)",
    senderShort: "প্রেরক:",
  },
  en: {
    backToApp: "Back to App",
    title: "Subscription Renewal & Payment",
    subtitle:
      "Choose a monthly or yearly plan, send payment, and submit your TrxID for quick manual verification.",
    loginRequired: "Sign in to manage subscription",
    loginDesc:
      "Please sign in with your pharmacy account to renew or verify payment.",
    loginBtn: "Go to Login",
    loadError: "Failed to load payment details",
    retry: "Try Again",
    noShopTitle: "No pharmacy profile found",
    noShopDesc:
      "Please open the main app first so your shop profile is initialized.",
    openApp: "Open App",
    shopStatusActive: "Active",
    shopStatusSuspended: "Suspended",
    shopStatusExpired: "Expired",
    expiryLabel: "Current Expiry:",
    pendingTitle: "ভেরিফিকেশনের অপেক্ষায় আছে (Pending Verification)",
    pendingDesc:
      "We received your payment submission. Once the admin verifies your TrxID, your shop activates and extends automatically.",
    notifyWhatsapp: "Notify Admin on WhatsApp for Faster Approval",
    step1Title: "1. Select Plan",
    monthlyLabel: "Monthly Plan",
    monthlyBadge: "50% OFF",
    monthlyDuration: "30 Days Access",
    monthlySub: "Flexible month-to-month access with all core tools",
    yearlyLabel: "Yearly Plan",
    yearlyDuration: "365 Days Access",
    bestValue: "Best Value",
    step2Title: "2. Payment Instructions",
    bdInstructionsTitle: "Bangladesh (৳) — bKash / Nagad Send Money",
    bdStep1: "Open your bKash or Nagad app and select 'Send Money'.",
    bdStep2: "Copy the Transaction ID (TrxID) and submit it in the form below.",
    inInstructionsTitle: "India (₹) — UPI Payment",
    inStep1: "Pay via GPay, PhonePe, Paytm, or any UPI app to the UPI ID below.",
    inStep2: "Enter your UPI Reference / Transaction ID in the form below.",
    bankLabel: "Bank Transfer Details",
    bkashLabel: "bKash (Personal)",
    nagadLabel: "Nagad (Personal)",
    upiLabel: "UPI ID",
    copy: "Copy",
    copied: "Copied",
    payableAmount: "Payable Amount:",
    step3Title: "3. Submit Payment Proof",
    methodLabel: "Payment Method *",
    senderLabelBD: "Sender Mobile Number *",
    senderPlaceholderBD: "e.g. 017XXXXXXXX",
    senderLabelIN: "Your UPI ID / Phone *",
    senderPlaceholderIN: "e.g. name@okicici or 98XXXXXXXX",
    trxLabel: "Transaction ID (TrxID) *",
    trxPlaceholder: "e.g. BKA8X92K1M or 432187654321",
    submitBtn: "Submit for Verification",
    submitting: "Submitting...",
    submitSuccess:
      "Payment request submitted! Status: ভেরিফিকেশনের অপেক্ষায় আছে (Pending).",
    historyTitle: "Payment Request History",
    statusPending: "Pending",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    planMonthly: "Monthly (30 Days)",
    planYearly: "Yearly (365 Days)",
    senderShort: "Sender:",
  },
} as const;

export function PaymentPortal() {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const [shop, setShop] = useState<Shop | null>(null);
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [todayISO, setTodayISO] = useState<string>("");
  const [lang, setLang] = useState<AppLanguage>("bn");

  const [plan, setPlan] = useState<PaymentPlanName>("monthly");
  const [method, setMethod] = useState<PaymentMethod>("bKash");
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setTodayISO(toLocalISODate(new Date()));
    setLoadState("loading");
    setErrorMsg(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setLoadState("unauthenticated");
        return;
      }

      const { data: shopRow, error: shopErr } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (shopErr) throw shopErr;

      if (!shopRow) {
        setShop(null);
        setRequests([]);
        setLoadState("ready");
        return;
      }

      const mappedShop = mapShopRow(shopRow);
      setShop(mappedShop);
      setLang(mappedShop.language);
      setSenderNumber(mappedShop.phone || "");

      const availableMethods = getMethodsForCurrency(mappedShop.currencySymbol);
      setMethod(availableMethods[0]);

      const { data: reqRows, error: reqErr } = await supabase
        .from("payment_requests")
        .select("*")
        .eq("shop_id", mappedShop.id)
        .order("created_at", { ascending: false })
        .limit(20);

      if (reqErr) throw reqErr;

      setRequests((reqRows ?? []).map(mapPaymentRequestRow));
      setLoadState("ready");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load payment data."
      );
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadData]);

  const t = COPY[lang];
  const isIndia = isIndiaCurrency(shop?.currencySymbol);
  const methods = useMemo(
    () => getMethodsForCurrency(shop?.currencySymbol),
    [shop?.currencySymbol]
  );

  const monthlyPricing = useMemo(
    () => getPlanAmount("monthly", shop?.currencySymbol),
    [shop?.currencySymbol]
  );
  const yearlyPricing = useMemo(
    () => getPlanAmount("yearly", shop?.currencySymbol),
    [shop?.currencySymbol]
  );
  const selectedPricing = plan === "yearly" ? yearlyPricing : monthlyPricing;

  const latestPending = useMemo(
    () => requests.find((r) => r.status === "pending") ?? null,
    [requests]
  );

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!shop) return;

    const cleanSender = senderNumber.trim();
    const cleanTrx = trxId.trim();
    if (cleanSender.length < 3 || cleanTrx.length < 3) {
      setSubmitError(
        lang === "bn"
          ? "অনুগ্রহ করে সঠিক নম্বর/UPI ও Transaction ID দিন।"
          : "Please enter a valid sender number/UPI and Transaction ID."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data: inserted, error } = await supabase
        .from("payment_requests")
        .insert({
          shop_id: shop.id,
          plan_name: plan,
          amount: selectedPricing.amount,
          currency: selectedPricing.currency,
          method,
          sender_number: cleanSender,
          trx_id: cleanTrx,
          status: "pending",
        })
        .select("*")
        .single();

      if (error) throw error;

      const mapped = mapPaymentRequestRow(inserted);
      setRequests((prev) => [mapped, ...prev]);
      setTrxId("");
      setSubmitSuccess(t.submitSuccess);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Payment submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadState === "loading") {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="h-14 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          <div className="h-44 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (loadState === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#059669]">
            <CreditCard className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            {t.loginRequired}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {t.loginDesc}
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            {t.loginBtn}
          </Link>
        </div>
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-base font-bold text-slate-900">
            {t.loadError}
          </h1>
          <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 break-words">
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-4 h-10 w-full rounded-xl bg-[#059669] text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <h1 className="text-base font-bold text-slate-900">
            {t.noShopTitle}
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">{t.noShopDesc}</p>
          <Link
            href="/app"
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            {t.openApp}
          </Link>
        </div>
      </div>
    );
  }

  const isExpired = Boolean(
    todayISO &&
      shop.subscriptionEnd &&
      diffDaysISO(shop.subscriptionEnd, todayISO) <= 0
  );
  const statusBadge = !shop.isActive
    ? {
        label: t.shopStatusSuspended,
        cls: "border-red-200 bg-red-50 text-red-700",
      }
    : isExpired
      ? {
          label: t.shopStatusExpired,
          cls: "border-amber-200 bg-amber-50 text-amber-800",
        }
      : {
          label: t.shopStatusActive,
          cls: "border-emerald-200 bg-emerald-50 text-[#059669]",
        };

  const whatsappNotifyUrl = latestPending
    ? buildAdminWhatsAppUrl(
        `আসসালামু আলাইকুম, আমি "${shop.shopName}" থেকে সাবস্ক্রিপশন পেমেন্ট করেছি।\nপ্ল্যান: ${latestPending.planName}\nপরিমাণ: ${latestPending.currency}${latestPending.amount}\nমাধ্যম: ${latestPending.method}\nTrxID: ${latestPending.trxId}\nঅনুগ্রহ করে ভেরিফাই করুন।`
      )
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <PharmaLogo href="/app" />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "bn" ? "en" : "bn"))}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Languages className="h-3.5 w-3.5 text-[#059669]" />
              <span>{lang === "bn" ? "English" : "বাংলা"}</span>
            </button>

            <Link
              href="/app"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.backToApp}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-8">
        {(isExpired || !shop.isActive) && (
          <div
            role="alert"
            className="animate-tab-enter flex items-start gap-3 rounded-2xl border border-red-200 bg-[#FEF2F2] p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#DC2626]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#DC2626]">
                {lang === "en"
                  ? "Your free trial / subscription has ended"
                  : "আপনার ফ্রি ট্রায়াল / সাবস্ক্রিপশন শেষ হয়েছে"}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-red-700/90">
                {lang === "en"
                  ? "Choose a Monthly or Yearly plan below and submit your TrxID to unlock your pharmacy immediately."
                  : "অ্যাপ আবার সচল করতে নিচে থেকে মাসিক বা বাৎসরিক প্যাকেজ বেছে পেমেন্ট করে TrxID জমা দিন।"}
              </p>
            </div>
          </div>
        )}

        {/* Shop Subscription Overview Card */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {t.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {t.subtitle}
              </p>
            </div>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadge.cls}`}
            >
              {statusBadge.label}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <span>{shop.shopName}</span>
              <span className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                {isIndia ? "₹ INR" : "৳ BDT"}
              </span>
            </div>
            <span className="text-slate-600 tabular-nums">
              {t.expiryLabel}{" "}
              <strong className="text-slate-900">
                {lang === "bn"
                  ? formatBanglaDate(shop.subscriptionEnd)
                  : shop.subscriptionEnd}
              </strong>
            </span>
          </div>
        </section>

        {/* Pending Verification Card */}
        {latestPending && (
          <section
            role="status"
            className="animate-tab-enter rounded-2xl border border-amber-300 bg-amber-50/80 p-5 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Clock className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-amber-950">
                  {t.pendingTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                  {t.pendingDesc}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-amber-200 bg-white/80 p-3 text-xs sm:grid-cols-4">
                  <div>
                    <span className="block text-[10px] text-slate-500">
                      TrxID
                    </span>
                    <strong className="font-mono text-slate-900 break-all">
                      {latestPending.trxId}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">
                      Method
                    </span>
                    <strong className="text-slate-900">
                      {latestPending.method}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">
                      Amount
                    </span>
                    <strong className="text-slate-900 tabular-nums">
                      {formatCurrency(
                        latestPending.amount,
                        latestPending.currency
                      )}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">
                      Plan
                    </span>
                    <strong className="text-slate-900">
                      {latestPending.planName === "yearly"
                        ? t.planYearly
                        : t.planMonthly}
                    </strong>
                  </div>
                </div>

                {whatsappNotifyUrl && (
                  <a
                    href={whatsappNotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t.notifyWhatsapp}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Step 1: Plan Selector */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">{t.step1Title}</h2>
            <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {lang === "bn" ? "বর্তমান প্ল্যান:" : "Current:"}{" "}
              {shop.planType === "yearly"
                ? lang === "bn"
                  ? "বাৎসরিক (Yearly)"
                  : "Yearly"
                : shop.planType === "monthly"
                  ? lang === "bn"
                    ? "মাসিক (Monthly)"
                    : "Monthly"
                  : lang === "bn"
                    ? "ফ্রি ট্রায়াল (Trial)"
                    : "Free Trial"}
            </span>
          </div>

          {(() => {
            const tier = getCurrencyPricingTier(shop.currencySymbol);
            const yearlySavings = Math.max(0, tier.monthly * 12 - tier.yearly);
            const yearlyMoEq = Math.round(tier.yearly / 12);
            const renewalMoEq = Math.round(tier.yearlyRenewal / 12);

            return (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPlan("monthly")}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                    plan === "monthly"
                      ? "border-[#059669] bg-[#ECFDF5]/40"
                      : "border-[#E2E8F0] bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {t.monthlyLabel}
                    </span>
                    <span className="rounded-full border border-amber-200/80 bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
                      {t.monthlyBadge}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-xs font-medium text-slate-400 line-through">
                      {formatCurrency(
                        monthlyPricing.anchorAmount,
                        monthlyPricing.currency,
                        lang
                      )}
                    </span>
                    <span className="text-2xl font-bold text-slate-900">
                      {formatCurrency(
                        monthlyPricing.amount,
                        monthlyPricing.currency,
                        lang
                      )}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {lang === "bn" ? "/ মাস" : "/ mo"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{t.monthlySub}</p>
                  <p className="mt-2 text-[11px] font-medium text-slate-400">
                    {t.monthlyDuration}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPlan("yearly")}
                  className={`relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                    plan === "yearly"
                      ? "border-[#059669] bg-[#ECFDF5]/50"
                      : "border-emerald-200 bg-white hover:border-[#059669]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                      <Sparkles className="h-3 w-3" />
                      {t.bestValue}
                    </span>
                    <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                      {t.yearlyDuration}
                    </span>
                  </div>
                  <span className="mt-2 text-sm font-bold text-slate-900">
                    {t.yearlyLabel}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span className="text-xs font-medium text-slate-400 line-through">
                      {formatCurrency(
                        yearlyPricing.anchorAmount,
                        yearlyPricing.currency,
                        lang
                      )}
                    </span>
                    <span className="text-2xl font-bold text-[#059669]">
                      {formatCurrency(
                        yearlyPricing.amount,
                        yearlyPricing.currency,
                        lang
                      )}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      {lang === "bn" ? "/ ১ম বছর" : "/ 1st yr"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-[#059669] tabular-nums">
                    {lang === "bn"
                      ? `মাত্র ${formatCurrency(yearlyMoEq, yearlyPricing.currency, lang)}/মাস • ${formatCurrency(yearlySavings, yearlyPricing.currency, lang)} সাশ্রয়`
                      : `Only ${formatCurrency(yearlyMoEq, yearlyPricing.currency, lang)}/mo • Save ${formatCurrency(yearlySavings, yearlyPricing.currency, lang)}`}
                  </p>
                  <p className="mt-1.5 rounded-lg border border-emerald-200/80 bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 tabular-nums">
                    {lang === "bn"
                      ? `২য় বছর থেকে রিনিউ মাত্র ${formatCurrency(tier.yearlyRenewal, yearlyPricing.currency, lang)}/বছর (${formatCurrency(renewalMoEq, yearlyPricing.currency, lang)}/মাস)`
                      : `Renews yr 2+ at ${formatCurrency(tier.yearlyRenewal, yearlyPricing.currency, lang)}/yr (${formatCurrency(renewalMoEq, yearlyPricing.currency, lang)}/mo)`}
                  </p>
                  <ul className="mt-2.5 space-y-1">
                    {YEARLY_PLUS_FEATURES[lang].map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-1.5 text-[11px] font-medium text-slate-700"
                      >
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#059669]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              </div>
            );
          })()}
        </section>

        {/* Step 2: Dynamic Payment Instructions */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">{t.step2Title}</h2>
            <span className="rounded-xl bg-emerald-50 px-3 py-1 text-xs font-bold text-[#059669] tabular-nums">
              {t.payableAmount}{" "}
              {formatCurrency(selectedPricing.amount, selectedPricing.currency)}
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-xs font-semibold text-slate-800">
              {isIndia ? t.inInstructionsTitle : t.bdInstructionsTitle}
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-600">
              <li>• {isIndia ? t.inStep1 : t.bdStep1}</li>
              <li>• {isIndia ? t.inStep2 : t.bdStep2}</li>
            </ul>

            <div className="mt-3.5 space-y-2">
              {!isIndia ? (
                <>
                  <CopyField
                    label={t.bkashLabel}
                    value={PAYMENT_CONFIG.bkashNumber}
                    copied={copiedKey === "bkash"}
                    copyLabel={t.copy}
                    copiedLabel={t.copied}
                    onCopy={() =>
                      void handleCopy("bkash", PAYMENT_CONFIG.bkashNumber)
                    }
                  />
                  <CopyField
                    label={t.nagadLabel}
                    value={PAYMENT_CONFIG.nagadNumber}
                    copied={copiedKey === "nagad"}
                    copyLabel={t.copy}
                    copiedLabel={t.copied}
                    onCopy={() =>
                      void handleCopy("nagad", PAYMENT_CONFIG.nagadNumber)
                    }
                  />
                </>
              ) : (
                <CopyField
                  label={t.upiLabel}
                  value={PAYMENT_CONFIG.upiId}
                  copied={copiedKey === "upi"}
                  copyLabel={t.copy}
                  copiedLabel={t.copied}
                  onCopy={() => void handleCopy("upi", PAYMENT_CONFIG.upiId)}
                />
              )}

              {method === "Bank" && (
                <div className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs">
                  <span className="block text-[11px] font-medium text-slate-500">
                    {t.bankLabel}
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {PAYMENT_CONFIG.bankInfo}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Step 3: Submission Form */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <h2 className="text-sm font-bold text-slate-900">{t.step3Title}</h2>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#059669]"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                {t.methodLabel}
              </span>
              <div
                className={`grid gap-2 ${
                  methods.length === 3 ? "grid-cols-3" : "grid-cols-2"
                }`}
              >
                {methods.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMethod(item)}
                    className={`h-11 rounded-xl border text-xs font-semibold transition ${
                      method === item
                        ? "border-[#059669] bg-emerald-50 text-[#059669]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="payment-sender"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {isIndia ? t.senderLabelIN : t.senderLabelBD}
              </label>
              <input
                id="payment-sender"
                type="text"
                required
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder={
                  isIndia ? t.senderPlaceholderIN : t.senderPlaceholderBD
                }
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="payment-trx"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                {t.trxLabel}
              </label>
              <input
                id="payment-trx"
                type="text"
                required
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder={t.trxPlaceholder}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? t.submitting : t.submitBtn}
            </button>
          </form>
        </section>

        {/* Payment Request History */}
        {requests.length > 0 && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h2 className="text-sm font-bold text-slate-900">
              {t.historyTitle}
            </h2>
            <div className="mt-3 divide-y divide-[#E2E8F0]">
              {requests.map((req) => {
                const badge =
                  req.status === "approved"
                    ? {
                        label: t.statusApproved,
                        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                        cls: "border-emerald-200 bg-emerald-50 text-[#059669]",
                      }
                    : req.status === "rejected"
                      ? {
                          label: t.statusRejected,
                          icon: <XCircle className="h-3.5 w-3.5" />,
                          cls: "border-red-200 bg-red-50 text-red-700",
                        }
                      : {
                          label: t.statusPending,
                          icon: <Clock className="h-3.5 w-3.5" />,
                          cls: "border-amber-200 bg-amber-50 text-amber-800",
                        };

                return (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {req.trxId}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {req.method}
                        </span>
                        <span className="text-xs font-bold text-[#059669] tabular-nums">
                          {formatCurrency(req.amount, req.currency)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {req.planName === "yearly"
                          ? t.planYearly
                          : t.planMonthly}{" "}
                        • {t.senderShort} {req.senderNumber} •{" "}
                        {req.createdAt.slice(0, 10)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                    >
                      {badge.icon}
                      <span>{badge.label}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function CopyField({
  label,
  value,
  copied,
  copyLabel,
  copiedLabel,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  copyLabel: string;
  copiedLabel: string;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5">
      <div className="min-w-0">
        <span className="block text-[11px] font-medium text-slate-500">
          {label}
        </span>
        <span className="block truncate font-mono text-sm font-bold text-slate-900 tabular-nums">
          {value}
        </span>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#059669]" />
            <span className="text-[#059669]">{copiedLabel}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>{copyLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}
