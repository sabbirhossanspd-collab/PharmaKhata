import type { Medicine, Patient } from "@/types/pharmacy";
import { addDaysISO, diffDaysISO } from "./dates";
import { formatNumberBN } from "./format";

export type ExpiryTone = "red" | "amber" | "green";

export interface ExpiryStatus {
  daysLeft: number;
  tone: ExpiryTone;
  label: string;
  badgeClass: string;
}

export function getMedicineExpiryStatus(
  medicine: Medicine,
  todayISO: string
): ExpiryStatus {
  const daysLeft = diffDaysISO(medicine.expiryDate, todayISO);

  if (daysLeft <= 15) {
    const label =
      daysLeft < 0
        ? "মেয়াদোত্তীর্ণ"
        : daysLeft === 0
          ? "আজই মেয়াদ শেষ"
          : `${formatNumberBN(daysLeft)} দিন বাকি`;

    return {
      daysLeft,
      tone: "red",
      label,
      badgeClass: "border-red-200 bg-red-50 text-red-700",
    };
  }

  if (daysLeft <= 30) {
    return {
      daysLeft,
      tone: "amber",
      label: `${formatNumberBN(daysLeft)} দিন বাকি`,
      badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  return {
    daysLeft,
    tone: "green",
    label: `নিরাপদ • ${formatNumberBN(daysLeft)} দিন`,
    badgeClass: "border-emerald-200 bg-emerald-50 text-[#059669]",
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
  todayISO: string
): RefillStatus {
  const nextRefillDate = addDaysISO(patient.lastPurchaseDate, patient.cycleDays);
  const daysUntilRefill = diffDaysISO(nextRefillDate, todayISO);
  const isDueSoon = daysUntilRefill <= 3;

  if (daysUntilRefill < 0) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: `${formatNumberBN(Math.abs(daysUntilRefill))} দিন পার হয়েছে`,
      badgeClass: "border-red-200 bg-red-50 text-red-700",
    };
  }

  if (daysUntilRefill === 0) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: "আজই রিফিল",
      badgeClass: "border-emerald-200 bg-emerald-50 text-[#059669]",
    };
  }

  if (daysUntilRefill <= 3) {
    return {
      nextRefillDate,
      daysUntilRefill,
      isDueSoon,
      label: `${formatNumberBN(daysUntilRefill)} দিন বাকি`,
      badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  return {
    nextRefillDate,
    daysUntilRefill,
    isDueSoon,
    label: `${formatNumberBN(daysUntilRefill)} দিন পর`,
    badgeClass: "border-[#E2E8F0] bg-[#F8FAFC] text-slate-600",
  };
}
