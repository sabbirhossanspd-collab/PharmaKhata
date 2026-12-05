export type CurrencySymbol = string;
export type WhatsAppCountryCode = string;
export type AppLanguage = "bn" | "en";

export interface Profile {
  id: string;
  fullName?: string;
  role: "owner" | "super_admin";
}

export type ShopPlanType = "trial" | "monthly" | "yearly";

export interface Shop {
  id: string;
  ownerId: string;
  shopName: string;
  phone?: string;
  country: string;
  countryCode: WhatsAppCountryCode;
  currencySymbol: CurrencySymbol;
  language: AppLanguage;
  planType: ShopPlanType;
  isActive: boolean;
  subscriptionEnd: string;
  createdAt: string;
}

export interface Medicine {
  id: string;
  shopId: string;
  name: string;
  genericName?: string;
  company?: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  expiryDate: string; // YYYY-MM-DD
  lastSoldAt: string; // YYYY-MM-DD
}

export type ExpiryReturnStatus = "pending_credit" | "settled";

export interface ExpiryReturn {
  id: string;
  shopId: string;
  medicineName: string;
  supplierName: string;
  qty: number;
  creditAmount: number;
  status: ExpiryReturnStatus;
  returnedDate: string;
  createdAt: string;
}

export type ShortListStatus = "pending" | "ordered";

export interface ShortListItem {
  id: string;
  shopId: string;
  medicineName: string;
  requestedCount: number;
  status: ShortListStatus;
  createdAt: string;
}

export interface CustomerDue {
  id: string;
  shopId: string;
  customerName: string;
  phone?: string;
  totalDue: number;
  note?: string;
  updatedAt: string;
  createdAt: string;
}

export interface SupplierBill {
  id: string;
  shopId: string;
  supplierName: string;
  mrPhone?: string;
  totalBill: number;
  paidAmount: number;
  dueDate?: string;
  note?: string;
  updatedAt: string;
  createdAt: string;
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
  expiryReturns: ExpiryReturn[];
  shortList: ShortListItem[];
  customerDues: CustomerDue[];
  supplierBills: SupplierBill[];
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
