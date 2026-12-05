export type CurrencySymbol = "৳" | "₹";
export type WhatsAppCountryCode = "88" | "91";

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  ownerName?: string;
  phone?: string;
  currency: CurrencySymbol;
  whatsappCountryCode: WhatsAppCountryCode;
  isActive: boolean;
  subscriptionEnd: string;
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
