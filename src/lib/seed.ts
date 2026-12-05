import type { Database } from "@/types/database";
import { addDaysISO, toLocalISODate } from "./dates";

type MedicineInsert = Database["public"]["Tables"]["medicines"]["Insert"];
type PatientInsert = Database["public"]["Tables"]["patients"]["Insert"];
type CashbookInsert = Database["public"]["Tables"]["cashbook_entries"]["Insert"];

/**
 * Creates starter Bangladeshi pharmacy records scoped to a newly created shop_id.
 */
export function createStarterShopSeed(
  shopId: string,
  todayISO: string = toLocalISODate()
): {
  medicines: MedicineInsert[];
  patients: PatientInsert[];
  cashbook: CashbookInsert[];
} {
  return {
    medicines: [
      {
        shop_id: shopId,
        name: "Napa Extend 665mg",
        company: "Beximco Pharma",
        purchase_price: 18,
        sell_price: 24,
        stock: 8,
        expiry_date: addDaysISO(todayISO, 6),
      },
      {
        shop_id: shopId,
        name: "Sergel 20mg",
        company: "Healthcare Pharma",
        purchase_price: 58,
        sell_price: 70,
        stock: 24,
        expiry_date: addDaysISO(todayISO, 11),
      },
      {
        shop_id: shopId,
        name: "Comet 500mg",
        company: "Square Pharma",
        purchase_price: 32,
        sell_price: 40,
        stock: 7,
        expiry_date: addDaysISO(todayISO, 19),
      },
      {
        shop_id: shopId,
        name: "Bizoran 5/20",
        company: "Beximco Pharma",
        purchase_price: 145,
        sell_price: 175,
        stock: 16,
        expiry_date: addDaysISO(todayISO, 24),
      },
      {
        shop_id: shopId,
        name: "Insulin Lantus",
        company: "Sanofi",
        purchase_price: 980,
        sell_price: 1150,
        stock: 5,
        expiry_date: addDaysISO(todayISO, 75),
      },
      {
        shop_id: shopId,
        name: "Seclo 20mg",
        company: "Square Pharma",
        purchase_price: 48,
        sell_price: 60,
        stock: 42,
        expiry_date: addDaysISO(todayISO, 120),
      },
    ],
    patients: [
      {
        shop_id: shopId,
        name: "মো. রহিম উদ্দিন",
        phone: "01711458920",
        medicine_name: "Comet 500mg",
        cycle_days: 30,
        last_purchase_date: addDaysISO(todayISO, -30),
      },
      {
        shop_id: shopId,
        name: "সালমা বেগম",
        phone: "01723891045",
        medicine_name: "Bizoran 5/20",
        cycle_days: 30,
        last_purchase_date: addDaysISO(todayISO, -28),
      },
      {
        shop_id: shopId,
        name: "করিম মিয়া",
        phone: "01756129834",
        medicine_name: "Sergel 20mg",
        cycle_days: 15,
        last_purchase_date: addDaysISO(todayISO, -16),
      },
      {
        shop_id: shopId,
        name: "আব্দুল হামিদ",
        phone: "01719347612",
        medicine_name: "Ecosprin 75mg",
        cycle_days: 30,
        last_purchase_date: addDaysISO(todayISO, -18),
      },
      {
        shop_id: shopId,
        name: "ফাতেমা খাতুন",
        phone: "01732784509",
        medicine_name: "Insulin Lantus",
        cycle_days: 30,
        last_purchase_date: addDaysISO(todayISO, -10),
      },
    ],
    cashbook: [
      {
        shop_id: shopId,
        entry_date: todayISO,
        sales: 14850,
        expenses: 2400,
        due: 1350,
        note: "দৈনিক খুচরা বিক্রি ও পাইকারি বিল",
      },
      {
        shop_id: shopId,
        entry_date: addDaysISO(todayISO, -1),
        sales: 16200,
        expenses: 5100,
        due: 900,
        note: "ইনসুলিন ও নিয়মিত ওষুধ স্টক ক্রয়",
      },
      {
        shop_id: shopId,
        entry_date: addDaysISO(todayISO, -2),
        sales: 12400,
        expenses: 1200,
        due: 650,
        note: "বিদ্যুৎ বিল ও আনুষঙ্গিক খরচ",
      },
      {
        shop_id: shopId,
        entry_date: addDaysISO(todayISO, -3),
        sales: 15900,
        expenses: 3000,
        due: 1100,
        note: "স্কয়ার ও বেক্সিমকো ডেলিভারি পেমেন্ট",
      },
      {
        shop_id: shopId,
        entry_date: addDaysISO(todayISO, -4),
        sales: 11750,
        expenses: 850,
        due: 400,
        note: "সন্ধ্যার ক্যাশ ক্লোজিং",
      },
    ],
  };
}
