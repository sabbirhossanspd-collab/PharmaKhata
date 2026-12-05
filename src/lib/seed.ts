import type { PharmacyData } from "@/types/pharmacy";
import { addDaysISO, toLocalISODate } from "./dates";

/**
 * Generates realistic Bangladeshi pharmacy dummy data dynamically relative to today.
 */
export function createSeedData(todayISO: string = toLocalISODate()): PharmacyData {
  return {
    medicines: [
      {
        id: "med-napa-extend",
        name: "Napa Extend 665mg",
        company: "Beximco Pharma",
        purchasePrice: 18,
        sellPrice: 24,
        stock: 8,
        expiryDate: addDaysISO(todayISO, 6),
      },
      {
        id: "med-sergel-20",
        name: "Sergel 20mg",
        company: "Healthcare Pharma",
        purchasePrice: 58,
        sellPrice: 70,
        stock: 24,
        expiryDate: addDaysISO(todayISO, 11),
      },
      {
        id: "med-comet-500",
        name: "Comet 500mg",
        company: "Square Pharma",
        purchasePrice: 32,
        sellPrice: 40,
        stock: 7,
        expiryDate: addDaysISO(todayISO, 19),
      },
      {
        id: "med-bizoran-5-20",
        name: "Bizoran 5/20",
        company: "Beximco Pharma",
        purchasePrice: 145,
        sellPrice: 175,
        stock: 16,
        expiryDate: addDaysISO(todayISO, 24),
      },
      {
        id: "med-insulin-lantus",
        name: "Insulin Lantus",
        company: "Sanofi",
        purchasePrice: 980,
        sellPrice: 1150,
        stock: 5,
        expiryDate: addDaysISO(todayISO, 75),
      },
      {
        id: "med-seclo-20",
        name: "Seclo 20mg",
        company: "Square Pharma",
        purchasePrice: 48,
        sellPrice: 60,
        stock: 42,
        expiryDate: addDaysISO(todayISO, 120),
      },
    ],
    patients: [
      {
        id: "pat-rahim",
        name: "মো. রহিম উদ্দিন",
        phone: "01711458920",
        medicineName: "Comet 500mg",
        cycleDays: 30,
        lastPurchaseDate: addDaysISO(todayISO, -30), // due today (0 days)
      },
      {
        id: "pat-salma",
        name: "সালমা বেগম",
        phone: "01723891045",
        medicineName: "Bizoran 5/20",
        cycleDays: 30,
        lastPurchaseDate: addDaysISO(todayISO, -28), // due in 2 days
      },
      {
        id: "pat-karim",
        name: "করিম মিয়া",
        phone: "01756129834",
        medicineName: "Sergel 20mg",
        cycleDays: 15,
        lastPurchaseDate: addDaysISO(todayISO, -16), // overdue by 1 day
      },
      {
        id: "pat-hamid",
        name: "আব্দুল হামিদ",
        phone: "01719347612",
        medicineName: "Ecosprin 75mg",
        cycleDays: 30,
        lastPurchaseDate: addDaysISO(todayISO, -18), // 12 days left
      },
      {
        id: "pat-fatema",
        name: "ফাতেমা খাতুন",
        phone: "01732784509",
        medicineName: "Insulin Lantus",
        cycleDays: 30,
        lastPurchaseDate: addDaysISO(todayISO, -10), // 20 days left
      },
    ],
    cashbook: [
      {
        id: "cash-day-0",
        date: todayISO,
        sales: 14850,
        expenses: 2400,
        due: 1350,
        note: "দৈনিক খুচরা বিক্রি ও পাইকারি বিল",
      },
      {
        id: "cash-day-1",
        date: addDaysISO(todayISO, -1),
        sales: 16200,
        expenses: 5100,
        due: 900,
        note: "ইনসুলিন ও নিয়মিত ওষুধ স্টক ক্রয়",
      },
      {
        id: "cash-day-2",
        date: addDaysISO(todayISO, -2),
        sales: 12400,
        expenses: 1200,
        due: 650,
        note: "বিদ্যুৎ বিল ও আনুষঙ্গিক খরচ",
      },
      {
        id: "cash-day-3",
        date: addDaysISO(todayISO, -3),
        sales: 15900,
        expenses: 3000,
        due: 1100,
        note: "স্কয়ার ও বেক্সিমকো ডেলিভারি পেমেন্ট",
      },
      {
        id: "cash-day-4",
        date: addDaysISO(todayISO, -4),
        sales: 11750,
        expenses: 850,
        due: 400,
        note: "সন্ধ্যার ক্যাশ ক্লোজিং",
      },
    ],
  };
}
