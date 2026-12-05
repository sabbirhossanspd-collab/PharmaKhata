/**
 * Bangla number, Taka currency, and WhatsApp refill link helpers.
 */

export function formatNumberBN(value: number): string {
  return new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatTaka(amount: number): string {
  const absFormatted = new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-৳${absFormatted}` : `৳${absFormatted}`;
}

export function normalizeBDPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) {
    return digits.slice(2); // 01XXXXXXXXX
  }
  return digits;
}

export function buildWhatsAppRefillUrl(
  patientName: string,
  phone: string,
  medicineName: string
): string {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("88") ? digits : `88${digits}`;
  const message = `আসসালামু আলাইকুম ${patientName}, রহমান ফার্মেসি থেকে বলছি। আপনার নিয়মিত ওষুধ (${medicineName}) সম্ভবত শেষের দিকে। প্রয়োজন হলে জানাবেন, আমরা রেডি করে রাখব।`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}
