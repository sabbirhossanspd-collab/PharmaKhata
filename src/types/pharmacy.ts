export type CurrencySymbol = string;
export type WhatsAppCountryCode = string;
export type AppLanguage = "bn" | "en";

export interface Profile {
  id: string;
  fullName?: string;
  role: "owner" | "super_admin";
}

export interface Shop {
  id: string;
  ownerId: string;
  shopName: string;
  phone?: string;
  country: string;
  countryCode: WhatsAppCountryCode;
  currencySymbol: CurrencySymbol;
  language: AppLanguage;
  isActive: boolean;
  subscriptionEnd: string;
  createdAt: string;
}

export interface Medicine {
  id: string;
  shopId: string;
  name: string;
  company?: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  expiryDate: string; // YYYY-MM-DD
}

export interface Patient {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  medicineName: string;
  cycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
}

export interface CashbookEntry {
  id: string;
  shopId: string;
  date: string; // YYYY-MM-DD
  sales: number;
  expenses: number;
  due: number;
  note?: string;
}

export interface PharmacyData {
  medicines: Medicine[];
  patients: Patient[];
  cashbook: CashbookEntry[];
}

export type PaymentPlanName = "monthly" | "yearly";
export type PaymentMethod = "bKash" | "Nagad" | "UPI" | "Bank";
export type PaymentStatus = "pending" | "approved" | "rejected";

export interface PaymentRequest {
  id: string;
  shopId: string;
  planName: PaymentPlanName;
  amount: number;
  currency: string;
  method: PaymentMethod;
  senderNumber: string;
  trxId: string;
  status: PaymentStatus;
  createdAt: string;
}
