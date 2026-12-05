import type { Database } from "@/types/database";
import type {
  AppLanguage,
  CurrencySymbol,
  PaymentMethod,
  PaymentPlanName,
  PaymentRequest,
  PaymentStatus,
} from "@/types/pharmacy";

type PaymentRequestRow =
  Database["public"]["Tables"]["payment_requests"]["Row"];

function readPositiveNumberEnv(
  raw: string | undefined,
  fallback: number
): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const PAYMENT_CONFIG = {
  bkashNumber: process.env.NEXT_PUBLIC_BKASH_NUMBER || "01352-151774",
  nagadNumber: process.env.NEXT_PUBLIC_NAGAD_NUMBER || "01352-151774",
  upiId: process.env.NEXT_PUBLIC_UPI_ID || "pharmakhata@upi",
  bankInfo:
    process.env.NEXT_PUBLIC_BANK_INFO ||
    "WhatsApp: +880 1352-151774 (Bank A/C on request)",
  pricing: {
    BDT: {
      currency: "৳" as const,
      monthly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_PRICE_BDT,
        399
      ),
      monthlyAnchor: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_ANCHOR_BDT,
        799
      ),
      yearly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_PRICE_BDT,
        3999
      ),
      yearlyAnchor: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_ANCHOR_BDT,
        7999
      ),
      yearlyRenewal: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_RENEWAL_BDT,
        1999
      ),
    },
    INR: {
      currency: "₹" as const,
      monthly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_PRICE_INR,
        399
      ),
      monthlyAnchor: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_ANCHOR_INR,
        799
      ),
      yearly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_PRICE_INR,
        3999
      ),
      yearlyAnchor: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_ANCHOR_INR,
        7999
      ),
      yearlyRenewal: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_RENEWAL_INR,
        1999
      ),
    },
  },
} as const;

export const MONTHLY_FEATURES: Record<AppLanguage, string[]> = {
  bn: [
    "এক্সপায়ারি অ্যালার্ট (৩০ / ৬০ / ৯০ দিন)",
    "সাপ্লায়ার রিটার্ন ট্র্যাকার (Pending Credit)",
    "জেনেরিক সার্চ ও ডেড স্টক অ্যালার্ট (৬০+ দিন)",
    "প্রতিদিনের শর্ট লিস্ট ও ১-ট্যাপ WhatsApp অর্ডার",
    "রোগীর রিফিল ও বাকি খাতা ১-ক্লিক WhatsApp",
    "দৈনিক ক্যাশবুক ও সাপ্লায়ার/এমআর বিল ট্র্যাকার",
    "বাংলা ও English বাইলিঙ্গুয়াল + মোবাইল PWA অ্যাপ",
    "স্ট্যান্ডার্ড সাপোর্ট",
  ],
  en: [
    "Expiry alerts (30 / 60 / 90 days)",
    "Supplier Return Tracker (Pending Credit)",
    "Generic search & Dead stock alert (60+ days)",
    "Daily Short List & 1-tap WhatsApp order export",
    "Patient Refill & Baki 1-click WhatsApp reminders",
    "Daily Cashbook & Supplier / MR Bill Tracker",
    "EN / বাংলা bilingual + installable PWA app",
    "Standard support",
  ],
};

export const YEARLY_PLUS_FEATURES: Record<AppLanguage, string[]> = {
  bn: [
    "CSV রিপোর্ট ও সম্পূর্ণ ব্যাকআপ ডাউনলোড",
    "ফ্রি অনবোর্ডিং সেটআপ ও স্টাফ কল ট্রেনিং",
    "প্রায়োরিটি WhatsApp সাপোর্ট ও সব ফিউচার আপডেট ফ্রি",
  ],
  en: [
    "CSV Report & Backup Download",
    "Free Onboarding Setup & Staff Call Training",
    "Priority WhatsApp Support & All Future Updates Free",
  ],
};

export function isIndiaCurrency(currency?: CurrencySymbol | string): boolean {
  return currency === "₹";
}

export function getCurrencyPricingTier(currency?: CurrencySymbol | string) {
  return isIndiaCurrency(currency)
    ? PAYMENT_CONFIG.pricing.INR
    : PAYMENT_CONFIG.pricing.BDT;
}

export function getPlanAmount(
  plan: PaymentPlanName,
  currency?: CurrencySymbol | string
): { amount: number; anchorAmount: number; currency: "৳" | "₹" } {
  const tier = getCurrencyPricingTier(currency);
  return {
    amount: tier[plan],
    anchorAmount: plan === "yearly" ? tier.yearlyAnchor : tier.monthlyAnchor,
    currency: tier.currency,
  };
}

export function getMethodsForCurrency(
  currency?: CurrencySymbol | string
): PaymentMethod[] {
  return isIndiaCurrency(currency)
    ? ["UPI", "Bank"]
    : ["bKash", "Nagad", "Bank"];
}

export function getPlanDurationDays(plan: PaymentPlanName): number {
  return plan === "yearly" ? 365 : 30;
}

export function mapPaymentRequestRow(row: PaymentRequestRow): PaymentRequest {
  const planName: PaymentPlanName =
    row.plan_name === "yearly" ? "yearly" : "monthly";
  const method: PaymentMethod =
    row.method === "Nagad" ||
    row.method === "UPI" ||
    row.method === "Bank"
      ? row.method
      : "bKash";
  const status: PaymentStatus =
    row.status === "approved" || row.status === "rejected"
      ? row.status
      : "pending";

  return {
    id: row.id,
    shopId: row.shop_id,
    planName,
    amount: Number(row.amount),
    currency: row.currency || "৳",
    method,
    senderNumber: row.sender_number,
    trxId: row.trx_id,
    status,
    createdAt: row.created_at,
  };
}
