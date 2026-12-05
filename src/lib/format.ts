import type { CurrencySymbol, WhatsAppCountryCode } from "@/types/pharmacy";

/**
 * Bangla number, dynamic currency formatting, and WhatsApp refill link helpers.
 */

export function formatNumberBN(value: number): string {
  return new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrency(
  amount: number,
  currency: CurrencySymbol = "৳"
): string {
  const locale = currency === "₹" ? "en-IN" : "bn-BD";
  const absFormatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return amount < 0
    ? `-${currency}${absFormatted}`
    : `${currency}${absFormatted}`;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function formatInternationalWhatsAppNumber(
  phone: string,
  countryCode: WhatsAppCountryCode = "88"
): string {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return "";

  if (digits.startsWith(countryCode) && digits.length >= 12) {
    return digits;
  }

  if (countryCode === "88") {
    return digits.startsWith("0") ? `88${digits}` : `880${digits}`;
  }

  // India (91): strip any leading zero from 10-digit local numbers
  return `91${digits.replace(/^0+/, "")}`;
}

export const ADMIN_WHATSAPP_NUMBER = "8801352151774";

export function buildAdminWhatsAppUrl(message: string): string {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppRefillUrl(
  patientName: string,
  phone: string,
  medicineName: string,
  shopName = "রহমান ফার্মেসি",
  countryCode: WhatsAppCountryCode = "88"
): string {
  const international = formatInternationalWhatsAppNumber(phone, countryCode);
  const message = `আসসালামু আলাইকুম ${patientName}, ${shopName} থেকে বলছি। আপনার নিয়মিত ওষুধ (${medicineName}) সম্ভবত শেষের দিকে। প্রয়োজন হলে জানাবেন, আমরা রেডি করে রাখব।`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}
