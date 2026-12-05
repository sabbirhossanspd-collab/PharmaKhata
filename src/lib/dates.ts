import type { AppLanguage } from "@/types/pharmacy";

/**
 * Local timezone YYYY-MM-DD date utilities to prevent UTC day-shift bugs.
 */

export function toLocalISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalISODate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysISO(baseISO: string, days: number): string {
  const date = parseLocalISODate(baseISO);
  date.setDate(date.getDate() + days);
  return toLocalISODate(date);
}

export function diffDaysISO(targetISO: string, fromISO: string): number {
  const target = parseLocalISODate(targetISO);
  const from = parseLocalISODate(fromISO);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target.getTime() - from.getTime()) / msPerDay);
}

export function formatDisplayDate(
  isoDate: string,
  lang: AppLanguage = "bn"
): string {
  try {
    const date = parseLocalISODate(isoDate);
    return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatBanglaDate(isoDate: string): string {
  return formatDisplayDate(isoDate, "bn");
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7); // YYYY-MM
}
