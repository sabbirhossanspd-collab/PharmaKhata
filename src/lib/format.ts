import type {
  AppLanguage,
  CurrencySymbol,
  ShortListItem,
  WhatsAppCountryCode,
} from "@/types/pharmacy";

/**
 * Bangla/English number, dynamic currency formatting, and WhatsApp link helpers.
 */

export function formatNumberBN(value: number): string {
  return new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumberLocale(
  value: number,
  lang: AppLanguage = "bn"
): string {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : "bn-BD", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrency(
  amount: number,
  currency: CurrencySymbol = "৳",
  lang?: AppLanguage
): string {
  const locale =
    lang === "en" ? "en-IN" : currency === "৳" ? "bn-BD" : "en-IN";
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
  const rawDigits = normalizePhoneDigits(phone);
  if (!rawDigits) return "";

  const cleanCode = normalizePhoneDigits(countryCode) || "880";
  const canonicalCode = cleanCode === "88" ? "880" : cleanCode;

  // If number already starts with the international country code, keep it cleanly.
  if (rawDigits.startsWith(canonicalCode) && rawDigits.length > canonicalCode.length + 6) {
    return rawDigits;
  }

  // Strip any leading 0 (e.g. 01712345678 -> 1712345678) and prepend canonical code (e.g. 880).
  const localDigits = rawDigits.replace(/^0+/, "");
  return `${canonicalCode}${localDigits}`;
}

export const ADMIN_WHATSAPP_NUMBER = "8801352151774";

export function buildAdminWhatsAppUrl(message: string): string {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildPaymentReminderUrl(
  shopName: string,
  phone: string,
  countryCode: WhatsAppCountryCode,
  formattedExpiryDate: string
): string {
  const international = formatInternationalWhatsAppNumber(phone, countryCode);
  const message = `আসসালামু আলাইকুম, PharmaKhata থেকে বলছি। আপনার "${shopName}" ফার্মেসির সাবস্ক্রিপশন মেয়াদ (${formattedExpiryDate}) শেষের দিকে / নবায়ন প্রয়োজন। নিরবচ্ছিন্ন সেবা চালু রাখতে অনুগ্রহ করে পেমেন্ট সম্পন্ন করুন। ধন্যবাদ।`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppRefillUrl(
  patientName: string,
  phone: string,
  medicineName: string,
  shopName = "রহমান ফার্মেসি",
  countryCode: WhatsAppCountryCode = "88",
  lang: AppLanguage = "bn"
): string {
  const international = formatInternationalWhatsAppNumber(phone, countryCode);
  const message =
    lang === "en"
      ? `Hello ${patientName}, this is ${shopName}. Your regular medicine (${medicineName}) may be running low. Let us know if you need a refill and we'll keep it ready.`
      : `আসসালামু আলাইকুম ${patientName}, ${shopName} থেকে বলছি। আপনার নিয়মিত ওষুধ (${medicineName}) সম্ভবত শেষের দিকে। প্রয়োজন হলে জানাবেন, আমরা রেডি করে রাখব।`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerDueWhatsAppUrl(
  customerName: string,
  phone: string,
  dueAmount: number,
  currency: CurrencySymbol,
  shopName: string,
  countryCode: WhatsAppCountryCode = "88",
  lang: AppLanguage = "bn"
): string {
  const international = formatInternationalWhatsAppNumber(phone, countryCode);
  const formattedDue = formatCurrency(dueAmount, currency, lang);
  const message =
    lang === "en"
      ? `Hello ${customerName}, this is ${shopName}. A polite reminder that your medicine due balance is ${formattedDue}. Kindly settle it at your convenience. Thank you.`
      : `আসসালামু আলাইকুম ${customerName}, ${shopName} থেকে বলছি। আপনার ওষুধের মোট বাকি ${formattedDue} রয়েছে। সুবিধামতো বাকি টাকা পরিশোধ করার জন্য অনুরোধ রইল। ধন্যবাদ।`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export function buildShortListExportText(
  items: ShortListItem[],
  shopName: string,
  lang: AppLanguage = "bn"
): string {
  const header =
    lang === "en"
      ? `Short List Order - ${shopName}:`
      : `দৈনিক অর্ডার শর্ট লিস্ট - ${shopName}:`;
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.medicineName} (x${item.requestedCount})`
  );
  return `${header}\n${lines.join("\n")}`;
}

export function buildWhatsAppShareTextUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
