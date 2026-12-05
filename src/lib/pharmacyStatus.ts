import type { AppLanguage, Medicine, Patient } from "@/types/pharmacy";
import { addDaysISO, diffDaysISO } from "./dates";
import { formatNumberLocale } from "./format";

export type ExpiryTone = "red" | "amber" | "green";

export interface ExpiryStatus {
  daysLeft: number;
  tone: ExpiryTone;
  label: string;
  badgeClass: string;
}

export function getMedicineExpiryStatus(
  medicine: Medicine,
  todayISO: string,
  lang: AppLanguage = "bn"
): ExpiryStatus {
  const daysLeft = diffDaysISO(medicine.expiryDate, todayISO);
  const num = formatNumberLocale(Math.abs(daysLeft), lang);

  if (daysLeft <= 15) {
    const label =
      daysLeft < 0
        ? lang === "en"
          ? "Expired"
          : "মেয়াদোত্তীর্ণ"
        : daysLeft === 0
          ? lang === "en"
            ? "Expires today"
            : "আজই মেয়াদ শেষ"
          : lang === "en"
            ? `${num}d left`
            : `${num} দিন বাকি`;

    return {
      daysLeft,
      tone: "red",
      label,
      badgeClass: "border-red-200/70 bg-[#FEF2F2] text-[#DC2626]",
    };
  }

  if (daysLeft <= 30) {
    return {
      daysLeft,
      tone: "amber",
      label: lang === "en" ? `${num}d left` : `${num} দিন বাকি`,
      badgeClass: "border-amber-200/70 bg-[#FFFBEB] text-[#D97706]",
    };
  }

  return {
    daysLeft,
    tone: "green",
    label: lang === "en" ? `Safe • ${num}d` : `নিরাপদ • ${num} দিন`,
    badgeClass: "border-emerald-200/70 bg-[#ECFDF5] text-[#059669]",
  };
}

export interface DeadStockStatus {
  isDead: boolean;
  daysSinceSold: number;
}

export function getDeadStockStatus(
  medicine: Medicine,
  todayISO: string
): DeadStockStatus {
  const soldDate = medicine.lastSoldAt || todayISO;
  const daysSinceSold = Math.max(0, diffDaysISO(todayISO, soldDate));
  return {
    isDead: medicine.stock > 0 && daysSinceSold > 60,
    daysSinceSold,
  };
}

export interface RefillStatus {
  nextRefillDate: string;
  daysUntilRefill: number;
  isDueSoon: boolean;
  label: string;
  badgeClass: string;
}

export function getPatientRefillStatus(
  patient: Patient,
  todayISO: string,
  lang: AppLanguage = "bn"
): RefillStatus {
  const nextRefillDate = addDaysISO(patient.lastPurchaseDate, patient.cycleDays);
  const daysUntilRefill = diffDaysISO(nextRefillDate, todayISO);
  const isDueSoon = daysUntilRefill <= 3;
  const num = formatNumberLocale(Math.abs(daysUntilRefill), lang);

  if (daysUntilRefill < 0) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: lang === "en" ? `${num}d overdue` : `${num} দিন পার হয়েছে`,
      badgeClass: "border-red-200/70 bg-[#FEF2F2] text-[#DC2626]",
    };
  }

  if (daysUntilRefill === 0) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: lang === "en" ? "Refill today" : "আজই রিফিল",
      badgeClass: "border-emerald-200/70 bg-[#ECFDF5] text-[#059669]",
    };
  }

  if (daysUntilRefill <= 3) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: lang === "en" ? `${num}d left` : `${num} দিন বাকি`,
      badgeClass: "border-amber-200/70 bg-[#FFFBEB] text-[#D97706]",
    };
  }

  return {
    nextRefillDate,
    daysUntilRefill,
    isDueSoon,
    label: lang === "en" ? `${num}d left` : `${num} দিন বাকি`,
    badgeClass: "border-slate-200 bg-slate-50 text-slate-600",
  };
}
