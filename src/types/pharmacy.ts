export interface Medicine {
  id: string;
  name: string;
  company?: string;
  purchasePrice: number;
  sellPrice: number;
  stock: number;
  expiryDate: string; // YYYY-MM-DD
}

export interface Patient {
  id: string;
  name: string;
  phone: string; // 017XXXXXXXX
  medicineName: string;
  cycleDays: number;
  lastPurchaseDate: string; // YYYY-MM-DD
}

export interface CashbookEntry {
  id: string;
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
