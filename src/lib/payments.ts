import type { Database } from "@/types/database";
import type {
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
      currency: "৳",
      monthly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_PRICE_BDT,
        500
      ),
      yearly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_PRICE_BDT,
        5000
      ),
    },
    INR: {
      currency: "₹",
      monthly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_MONTHLY_PRICE_INR,
        499
      ),
      yearly: readPositiveNumberEnv(
        process.env.NEXT_PUBLIC_YEARLY_PRICE_INR,
        4999
      ),
    },
  },
} as const;

export function isIndiaCurrency(currency?: CurrencySymbol | string): boolean {
  return currency === "₹";
}

export function getPlanAmount(
  plan: PaymentPlanName,
  currency?: CurrencySymbol | string
): { amount: number; currency: "৳" | "₹" } {
  if (isIndiaCurrency(currency)) {
    return {
      amount: PAYMENT_CONFIG.pricing.INR[plan],
      currency: "₹",
    };
  }
  return {
    amount: PAYMENT_CONFIG.pricing.BDT[plan],
    currency: "৳",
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
