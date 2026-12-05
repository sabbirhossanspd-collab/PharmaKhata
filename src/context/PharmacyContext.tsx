"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import type {
  AppLanguage,
  CashbookEntry,
  CurrencySymbol,
  CustomerDue,
  ExpiryReturn,
  Medicine,
  Patient,
  PharmacyData,
  Shop,
  ShortListItem,
  SupplierBill,
  WhatsAppCountryCode,
} from "@/types/pharmacy";
import type { Database } from "@/types/database";
import { addDaysISO, toLocalISODate } from "@/lib/dates";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type ShopRow = Database["public"]["Tables"]["shops"]["Row"];
type MedicineRow = Database["public"]["Tables"]["medicines"]["Row"];
type PatientRow = Database["public"]["Tables"]["patients"]["Row"];
type CashbookRow = Database["public"]["Tables"]["cashbook"]["Row"];
type ExpiryReturnRow = Database["public"]["Tables"]["expiry_returns"]["Row"];
type ShortListRow = Database["public"]["Tables"]["short_list"]["Row"];
type CustomerDueRow = Database["public"]["Tables"]["customer_dues"]["Row"];
type SupplierBillRow = Database["public"]["Tables"]["supplier_bills"]["Row"];

export type AuthStatus = "loading" | "unauthenticated" | "ready" | "error";

interface UpdateShopInput {
  shopName: string;
  currencySymbol: CurrencySymbol;
  countryCode: WhatsAppCountryCode;
  language?: AppLanguage;
}

interface PharmacyContextValue {
  authStatus: AuthStatus;
  isHydrated: boolean;
  errorMessage: string | null;
  mutationError: string | null;
  clearMutationError: () => void;
  todayISO: string;
  shop: Shop | null;
  medicines: Medicine[];
  patients: Patient[];
  cashbook: CashbookEntry[];
  expiryReturns: ExpiryReturn[];
  shortList: ShortListItem[];
  customerDues: CustomerDue[];
  supplierBills: SupplierBill[];
  adjustMedicineStock: (id: string, delta: number) => Promise<void>;
  addMedicine: (
    medicine: Omit<Medicine, "id" | "shopId" | "lastSoldAt">
  ) => Promise<boolean>;
  updateMedicine: (
    id: string,
    medicine: Omit<Medicine, "id" | "shopId" | "lastSoldAt">
  ) => Promise<boolean>;
  deleteMedicine: (id: string) => Promise<void>;
  addExpiryReturn: (
    item: Omit<ExpiryReturn, "id" | "shopId" | "createdAt" | "status">
  ) => Promise<boolean>;
  settleExpiryReturn: (id: string) => Promise<void>;
  deleteExpiryReturn: (id: string) => Promise<void>;
  addShortListItem: (medicineName: string) => Promise<boolean>;
  incrementShortListCount: (id: string) => Promise<void>;
  toggleShortListStatus: (id: string) => Promise<void>;
  deleteShortListItem: (id: string) => Promise<void>;
  addCustomerDue: (
    due: Omit<CustomerDue, "id" | "shopId" | "createdAt" | "updatedAt">
  ) => Promise<boolean>;
  recordCustomerPayment: (id: string, paymentAmount: number) => Promise<boolean>;
  deleteCustomerDue: (id: string) => Promise<void>;
  addSupplierBill: (
    bill: Omit<SupplierBill, "id" | "shopId" | "createdAt" | "updatedAt">
  ) => Promise<boolean>;
  recordSupplierPayment: (id: string, paymentAmount: number) => Promise<boolean>;
  deleteSupplierBill: (id: string) => Promise<void>;
  markPatientRefilled: (id: string) => Promise<void>;
  addPatient: (patient: Omit<Patient, "id" | "shopId">) => Promise<boolean>;
  deletePatient: (id: string) => Promise<void>;
  addCashbookEntry: (
    entry: Omit<CashbookEntry, "id" | "shopId">
  ) => Promise<boolean>;
  deleteCashbookEntry: (id: string) => Promise<void>;
  updateShopSettings: (input: UpdateShopInput) => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const EMPTY_DATA: PharmacyData = {
  medicines: [],
  patients: [],
  cashbook: [],
  expiryReturns: [],
  shortList: [],
  customerDues: [],
  supplierBills: [],
};

const PharmacyContext = createContext<PharmacyContextValue | null>(null);

function formatSupabaseError(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const obj = err as { message?: unknown; code?: unknown; details?: unknown };
    const msg = String(obj.message ?? fallback);
    const code = obj.code ? ` (${String(obj.code)})` : "";
    return `${msg}${code}`;
  }
  return fallback;
}

export function mapShopRow(row: ShopRow): Shop {
  return {
    id: row.id,
    ownerId: row.owner_id,
    shopName: row.shop_name,
    phone: row.phone ?? undefined,
    country: row.country,
    countryCode: row.country_code || "88",
    currencySymbol: row.currency_symbol || "৳",
    language: row.language === "en" ? "en" : "bn",
    planType:
      row.plan_type === "monthly"
        ? "monthly"
        : row.plan_type === "yearly"
          ? "yearly"
          : "trial",
    isActive: row.is_active,
    subscriptionEnd: row.subscription_end,
    createdAt: row.created_at,
  };
}

function mapMedicineRow(row: MedicineRow): Medicine {
  return {
    id: row.id,
    shopId: row.shop_id,
    name: row.name,
    genericName: row.generic_name ?? undefined,
    company: row.company ?? undefined,
    purchasePrice: Number(row.purchase_price),
    sellPrice: Number(row.sell_price),
    stock: row.stock,
    expiryDate: row.expiry_date,
    lastSoldAt: row.last_sold_at || row.created_at.slice(0, 10),
  };
}

function mapExpiryReturnRow(row: ExpiryReturnRow): ExpiryReturn {
  return {
    id: row.id,
    shopId: row.shop_id,
    medicineName: row.medicine_name,
    supplierName: row.supplier_name,
    qty: row.qty,
    creditAmount: Number(row.credit_amount),
    status: row.status === "settled" ? "settled" : "pending_credit",
    returnedDate: row.returned_date,
    createdAt: row.created_at,
  };
}

function mapShortListRow(row: ShortListRow): ShortListItem {
  return {
    id: row.id,
    shopId: row.shop_id,
    medicineName: row.medicine_name,
    requestedCount: row.requested_count,
    status: row.status === "ordered" ? "ordered" : "pending",
    createdAt: row.created_at,
  };
}

function mapCustomerDueRow(row: CustomerDueRow): CustomerDue {
  return {
    id: row.id,
    shopId: row.shop_id,
    customerName: row.customer_name,
    phone: row.phone ?? undefined,
    totalDue: Number(row.total_due),
    note: row.note ?? undefined,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

function mapSupplierBillRow(row: SupplierBillRow): SupplierBill {
  return {
    id: row.id,
    shopId: row.shop_id,
    supplierName: row.supplier_name,
    mrPhone: row.mr_phone ?? undefined,
    totalBill: Number(row.total_bill),
    paidAmount: Number(row.paid_amount),
    dueDate: row.due_date ?? undefined,
    note: row.note ?? undefined,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

function mapPatientRow(row: PatientRow): Patient {
  return {
    id: row.id,
    shopId: row.shop_id,
    name: row.name,
    phone: row.phone,
    medicineName: row.medicine_name,
    cycleDays: row.cycle_days,
    lastPurchaseDate: row.last_purchase_date,
  };
}

function mapCashbookRow(row: CashbookRow): CashbookEntry {
  return {
    id: row.id,
    shopId: row.shop_id,
    date: row.entry_date,
    sales: Number(row.sales),
    expenses: Number(row.expenses),
    due: Number(row.due),
    note: row.note ?? undefined,
  };
}

/**
 * 100% Supabase-backed pharmacy state scoped to the authenticated user's shop_id.
 * Never falls back to dummy data or localStorage.
 */
export function PharmacyProvider({ children }: { children: ReactNode }) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [todayISO, setTodayISO] = useState<string>("");
  const [shop, setShop] = useState<Shop | null>(null);
  const [data, setData] = useState<PharmacyData>(EMPTY_DATA);

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const loadForUser = useCallback(async (user: User | null) => {
    const today = toLocalISODate(new Date());
    setTodayISO(today);

    if (!user) {
      setShop(null);
      setData(EMPTY_DATA);
      setErrorMessage(null);
      setMutationError(null);
      setAuthStatus("unauthenticated");
      return;
    }

    try {
      const supabase = getSupabaseBrowserClient();
      setErrorMessage(null);
      setMutationError(null);

      const { data: existingShop, error: shopError } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (shopError) throw shopError;

      let resolvedShopRow = existingShop;

      // Auto-create default shop row on first login if none exists yet (no dummy child rows).
      if (!resolvedShopRow) {
        const meta = user.user_metadata as
          | {
              pharmacy_name?: string;
              phone?: string;
            }
          | undefined;

        const { data: createdShop, error: createError } = await supabase
          .from("shops")
          .insert({
            owner_id: user.id,
            shop_name: meta?.pharmacy_name?.trim() || "আমার ফার্মেসি",
            phone: meta?.phone?.trim() || null,
            country: "BD",
            country_code: "88",
            currency_symbol: "৳",
            language: "bn",
            plan_type: "trial",
            is_active: true,
            subscription_end: addDaysISO(today, 30),
          })
          .select("*")
          .single();

        if (createError) throw createError;
        resolvedShopRow = createdShop;
      }

      const mappedShop = mapShopRow(resolvedShopRow);
      setShop(mappedShop);

      if (!mappedShop.isActive || mappedShop.subscriptionEnd < today) {
        setData(EMPTY_DATA);
        setAuthStatus("ready");
        return;
      }

      const [
        medsRes,
        patientsRes,
        cashRes,
        returnsRes,
        shortListRes,
        duesRes,
        billsRes,
      ] = await Promise.all([
        supabase
          .from("medicines")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("expiry_date", { ascending: true }),
        supabase
          .from("patients")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("last_purchase_date", { ascending: true }),
        supabase
          .from("cashbook")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("entry_date", { ascending: false }),
        supabase
          .from("expiry_returns")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("returned_date", { ascending: false }),
        supabase
          .from("short_list")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("customer_dues")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("supplier_bills")
          .select("*")
          .eq("shop_id", mappedShop.id)
          .order("created_at", { ascending: false }),
      ]);

      if (medsRes.error) throw medsRes.error;
      if (patientsRes.error) throw patientsRes.error;
      if (cashRes.error) throw cashRes.error;
      if (returnsRes.error) throw returnsRes.error;
      if (shortListRes.error) throw shortListRes.error;
      if (duesRes.error) throw duesRes.error;
      if (billsRes.error) throw billsRes.error;

      setData({
        medicines: (medsRes.data ?? []).map(mapMedicineRow),
        patients: (patientsRes.data ?? []).map(mapPatientRow),
        cashbook: (cashRes.data ?? []).map(mapCashbookRow),
        expiryReturns: (returnsRes.data ?? []).map(mapExpiryReturnRow),
        shortList: (shortListRes.data ?? []).map(mapShortListRow),
        customerDues: (duesRes.data ?? []).map(mapCustomerDueRow),
        supplierBills: (billsRes.data ?? []).map(mapSupplierBillRow),
      });
      setAuthStatus("ready");
    } catch (err) {
      setErrorMessage(
        formatSupabaseError(err, "Supabase থেকে তথ্য লোড করা যায়নি।")
      );
      setAuthStatus("error");
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (mounted) {
          await loadForUser(session?.user ?? null);
        }

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          if (mounted) {
            void loadForUser(nextSession?.user ?? null);
          }
        });

        return () => {
          subscription.unsubscribe();
        };
      } catch (err) {
        if (mounted) {
          setErrorMessage(
            formatSupabaseError(err, "Supabase সংযোগ শুরু করা যায়নি।")
          );
          setAuthStatus("error");
        }
        return undefined;
      }
    };

    let cleanup: (() => void) | undefined;
    void init().then((fn) => {
      cleanup = fn;
    });

    return () => {
      mounted = false;
      cleanup?.();
    };
  }, [loadForUser]);

  const refreshData = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();
      if (error) throw error;
      await loadForUser(session?.user ?? null);
    } catch (err) {
      setErrorMessage(
        formatSupabaseError(err, "সেশন রিফ্রেশ করা যায়নি।")
      );
      setAuthStatus("error");
    }
  }, [loadForUser]);

  const adjustMedicineStock = useCallback(
    async (id: string, delta: number) => {
      if (!shop) return;
      const target = data.medicines.find((m) => m.id === id);
      if (!target) return;

      setMutationError(null);
      const previousStock = target.stock;
      const previousLastSoldAt = target.lastSoldAt;
      const nextStock = Math.max(0, previousStock + delta);
      const isSale = delta < 0 && nextStock < previousStock;
      const nextLastSoldAt = isSale
        ? toLocalISODate(new Date())
        : previousLastSoldAt;

      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === id
            ? { ...m, stock: nextStock, lastSoldAt: nextLastSoldAt }
            : m
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const updatePayload: Database["public"]["Tables"]["medicines"]["Update"] =
          isSale
            ? { stock: nextStock, last_sold_at: nextLastSoldAt }
            : { stock: nextStock };

        const { error } = await supabase
          .from("medicines")
          .update(updatePayload)
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === id
              ? {
                  ...m,
                  stock: previousStock,
                  lastSoldAt: previousLastSoldAt,
                }
              : m
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "ওষুধের স্টক আপডেট করা যায়নি।")
        );
      }
    },
    [shop, data.medicines]
  );

  const addMedicine = useCallback(
    async (
      medicine: Omit<Medicine, "id" | "shopId" | "lastSoldAt">
    ): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);
      const today = toLocalISODate(new Date());

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("medicines")
          .insert({
            shop_id: shop.id,
            name: medicine.name,
            generic_name: medicine.genericName || null,
            company: medicine.company || null,
            purchase_price: medicine.purchasePrice,
            sell_price: medicine.sellPrice,
            stock: medicine.stock,
            expiry_date: medicine.expiryDate,
            last_sold_at: today,
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          medicines: [mapMedicineRow(inserted), ...prev.medicines],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "নতুন ওষুধ সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const updateMedicine = useCallback(
    async (
      id: string,
      medicine: Omit<Medicine, "id" | "shopId" | "lastSoldAt">
    ): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: updated, error } = await supabase
          .from("medicines")
          .update({
            name: medicine.name,
            generic_name: medicine.genericName || null,
            company: medicine.company || null,
            purchase_price: medicine.purchasePrice,
            sell_price: medicine.sellPrice,
            stock: medicine.stock,
            expiry_date: medicine.expiryDate,
          })
          .eq("id", id)
          .eq("shop_id", shop.id)
          .select("*")
          .single();

        if (error) throw error;
        const mapped = mapMedicineRow(updated);
        setData((prev) => ({
          ...prev,
          medicines: prev.medicines.map((m) => (m.id === id ? mapped : m)),
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "ওষুধের তথ্য আপডেট করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const deleteMedicine = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.medicines;

      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.filter((m) => m.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("medicines")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, medicines: snapshot }));
        setMutationError(formatSupabaseError(err, "ওষুধ মুছে ফেলা যায়নি।"));
      }
    },
    [shop, data.medicines]
  );

  const addExpiryReturn = useCallback(
    async (
      item: Omit<ExpiryReturn, "id" | "shopId" | "createdAt" | "status">
    ): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("expiry_returns")
          .insert({
            shop_id: shop.id,
            medicine_name: item.medicineName,
            supplier_name: item.supplierName,
            qty: item.qty,
            credit_amount: item.creditAmount,
            returned_date: item.returnedDate,
            status: "pending_credit",
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          expiryReturns: [mapExpiryReturnRow(inserted), ...prev.expiryReturns],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "রিটার্ন এন্ট্রি সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const settleExpiryReturn = useCallback(
    async (id: string) => {
      if (!shop) return;
      const target = data.expiryReturns.find((r) => r.id === id);
      if (!target || target.status === "settled") return;

      setMutationError(null);
      setData((prev) => ({
        ...prev,
        expiryReturns: prev.expiryReturns.map((r) =>
          r.id === id ? { ...r, status: "settled" } : r
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("expiry_returns")
          .update({ status: "settled" })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          expiryReturns: prev.expiryReturns.map((r) =>
            r.id === id ? { ...r, status: "pending_credit" } : r
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "রিটার্ন স্ট্যাটাস আপডেট করা যায়নি।")
        );
      }
    },
    [shop, data.expiryReturns]
  );

  const deleteExpiryReturn = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.expiryReturns;

      setData((prev) => ({
        ...prev,
        expiryReturns: prev.expiryReturns.filter((r) => r.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("expiry_returns")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, expiryReturns: snapshot }));
        setMutationError(
          formatSupabaseError(err, "রিটার্ন এন্ট্রি মুছে ফেলা যায়নি।")
        );
      }
    },
    [shop, data.expiryReturns]
  );

  const addShortListItem = useCallback(
    async (medicineName: string): Promise<boolean> => {
      if (!shop) return false;
      const cleanName = medicineName.trim();
      if (!cleanName) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("short_list")
          .insert({
            shop_id: shop.id,
            medicine_name: cleanName,
            requested_count: 1,
            status: "pending",
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          shortList: [mapShortListRow(inserted), ...prev.shortList],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "শর্ট লিস্টে যোগ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const incrementShortListCount = useCallback(
    async (id: string) => {
      if (!shop) return;
      const target = data.shortList.find((item) => item.id === id);
      if (!target) return;

      const prevCount = target.requestedCount;
      const nextCount = prevCount + 1;
      setMutationError(null);

      setData((prev) => ({
        ...prev,
        shortList: prev.shortList.map((item) =>
          item.id === id ? { ...item, requestedCount: nextCount } : item
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("short_list")
          .update({ requested_count: nextCount })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          shortList: prev.shortList.map((item) =>
            item.id === id ? { ...item, requestedCount: prevCount } : item
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "সংখ্যা বাড়ানো যায়নি।")
        );
      }
    },
    [shop, data.shortList]
  );

  const toggleShortListStatus = useCallback(
    async (id: string) => {
      if (!shop) return;
      const target = data.shortList.find((item) => item.id === id);
      if (!target) return;

      const prevStatus = target.status;
      const nextStatus = prevStatus === "ordered" ? "pending" : "ordered";
      setMutationError(null);

      setData((prev) => ({
        ...prev,
        shortList: prev.shortList.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("short_list")
          .update({ status: nextStatus })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          shortList: prev.shortList.map((item) =>
            item.id === id ? { ...item, status: prevStatus } : item
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "স্ট্যাটাস পরিবর্তন করা যায়নি।")
        );
      }
    },
    [shop, data.shortList]
  );

  const deleteShortListItem = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.shortList;

      setData((prev) => ({
        ...prev,
        shortList: prev.shortList.filter((item) => item.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("short_list")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, shortList: snapshot }));
        setMutationError(
          formatSupabaseError(err, "আইটেম মুছে ফেলা যায়নি।")
        );
      }
    },
    [shop, data.shortList]
  );

  const addCustomerDue = useCallback(
    async (
      due: Omit<CustomerDue, "id" | "shopId" | "createdAt" | "updatedAt">
    ): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("customer_dues")
          .insert({
            shop_id: shop.id,
            customer_name: due.customerName,
            phone: due.phone || null,
            total_due: Math.max(0, due.totalDue),
            note: due.note || null,
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          customerDues: [mapCustomerDueRow(inserted), ...prev.customerDues],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "বাকি এন্ট্রি সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const recordCustomerPayment = useCallback(
    async (id: string, paymentAmount: number): Promise<boolean> => {
      if (!shop) return false;
      const target = data.customerDues.find((d) => d.id === id);
      if (!target) return false;

      const prevDue = target.totalDue;
      const nextDue = Math.max(0, prevDue - Math.max(0, paymentAmount));
      const nowISO = new Date().toISOString();
      setMutationError(null);

      setData((prev) => ({
        ...prev,
        customerDues: prev.customerDues.map((d) =>
          d.id === id ? { ...d, totalDue: nextDue, updatedAt: nowISO } : d
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("customer_dues")
          .update({ total_due: nextDue, updated_at: nowISO })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
        return true;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          customerDues: prev.customerDues.map((d) =>
            d.id === id ? { ...d, totalDue: prevDue } : d
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "পেমেন্ট আপডেট করা যায়নি।")
        );
        return false;
      }
    },
    [shop, data.customerDues]
  );

  const deleteCustomerDue = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.customerDues;

      setData((prev) => ({
        ...prev,
        customerDues: prev.customerDues.filter((d) => d.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("customer_dues")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, customerDues: snapshot }));
        setMutationError(
          formatSupabaseError(err, "বাকি এন্ট্রি মুছে ফেলা যায়নি।")
        );
      }
    },
    [shop, data.customerDues]
  );

  const addSupplierBill = useCallback(
    async (
      bill: Omit<SupplierBill, "id" | "shopId" | "createdAt" | "updatedAt">
    ): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const totalBill = Math.max(0, bill.totalBill);
        const paidAmount = Math.min(totalBill, Math.max(0, bill.paidAmount));
        const { data: inserted, error } = await supabase
          .from("supplier_bills")
          .insert({
            shop_id: shop.id,
            supplier_name: bill.supplierName,
            mr_phone: bill.mrPhone || null,
            total_bill: totalBill,
            paid_amount: paidAmount,
            due_date: bill.dueDate || null,
            note: bill.note || null,
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          supplierBills: [mapSupplierBillRow(inserted), ...prev.supplierBills],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "সাপ্লায়ার বিল সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const recordSupplierPayment = useCallback(
    async (id: string, paymentAmount: number): Promise<boolean> => {
      if (!shop) return false;
      const target = data.supplierBills.find((b) => b.id === id);
      if (!target) return false;

      const prevPaid = target.paidAmount;
      const nextPaid = Math.min(
        target.totalBill,
        prevPaid + Math.max(0, paymentAmount)
      );
      const nowISO = new Date().toISOString();
      setMutationError(null);

      setData((prev) => ({
        ...prev,
        supplierBills: prev.supplierBills.map((b) =>
          b.id === id ? { ...b, paidAmount: nextPaid, updatedAt: nowISO } : b
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("supplier_bills")
          .update({ paid_amount: nextPaid, updated_at: nowISO })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
        return true;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          supplierBills: prev.supplierBills.map((b) =>
            b.id === id ? { ...b, paidAmount: prevPaid } : b
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "সাপ্লায়ার পেমেন্ট আপডেট করা যায়নি।")
        );
        return false;
      }
    },
    [shop, data.supplierBills]
  );

  const deleteSupplierBill = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.supplierBills;

      setData((prev) => ({
        ...prev,
        supplierBills: prev.supplierBills.filter((b) => b.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("supplier_bills")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, supplierBills: snapshot }));
        setMutationError(
          formatSupabaseError(err, "সাপ্লায়ার বিল মুছে ফেলা যায়নি।")
        );
      }
    },
    [shop, data.supplierBills]
  );

  const markPatientRefilled = useCallback(
    async (id: string) => {
      if (!shop) return;
      const today = toLocalISODate(new Date());
      const target = data.patients.find((p) => p.id === id);
      if (!target) return;

      setMutationError(null);
      const prevDate = target.lastPurchaseDate;

      setData((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === id ? { ...p, lastPurchaseDate: today } : p
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("patients")
          .update({ last_purchase_date: today })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === id ? { ...p, lastPurchaseDate: prevDate } : p
          ),
        }));
        setMutationError(
          formatSupabaseError(err, "রোগীর রিফিল তারিখ আপডেট করা যায়নি।")
        );
      }
    },
    [shop, data.patients]
  );

  const addPatient = useCallback(
    async (patient: Omit<Patient, "id" | "shopId">): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("patients")
          .insert({
            shop_id: shop.id,
            name: patient.name,
            phone: patient.phone,
            medicine_name: patient.medicineName,
            cycle_days: patient.cycleDays,
            last_purchase_date: patient.lastPurchaseDate,
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          patients: [mapPatientRow(inserted), ...prev.patients],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "নতুন রোগী সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const deletePatient = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.patients;

      setData((prev) => ({
        ...prev,
        patients: prev.patients.filter((p) => p.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("patients")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, patients: snapshot }));
        setMutationError(formatSupabaseError(err, "রোগীর তথ্য মুছে ফেলা যায়নি।"));
      }
    },
    [shop, data.patients]
  );

  const addCashbookEntry = useCallback(
    async (entry: Omit<CashbookEntry, "id" | "shopId">): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("cashbook")
          .insert({
            shop_id: shop.id,
            entry_date: entry.date,
            sales: entry.sales,
            expenses: entry.expenses,
            due: entry.due,
            note: entry.note || null,
          })
          .select("*")
          .single();

        if (error) throw error;
        setData((prev) => ({
          ...prev,
          cashbook: [mapCashbookRow(inserted), ...prev.cashbook],
        }));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "দৈনিক হিসাব সংরক্ষণ করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const deleteCashbookEntry = useCallback(
    async (id: string) => {
      if (!shop) return;
      setMutationError(null);
      const snapshot = data.cashbook;

      setData((prev) => ({
        ...prev,
        cashbook: prev.cashbook.filter((c) => c.id !== id),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("cashbook")
          .delete()
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({ ...prev, cashbook: snapshot }));
        setMutationError(formatSupabaseError(err, "হিসাব এন্ট্রি মুছে ফেলা যায়নি।"));
      }
    },
    [shop, data.cashbook]
  );

  const updateShopSettings = useCallback(
    async (input: UpdateShopInput): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: updated, error } = await supabase
          .from("shops")
          .update({
            shop_name: input.shopName.trim() || shop.shopName,
            currency_symbol: input.currencySymbol,
            country_code: input.countryCode,
            country: input.countryCode === "91" ? "IN" : "BD",
            language: input.language ?? shop.language,
          })
          .eq("id", shop.id)
          .eq("owner_id", shop.ownerId)
          .select("*")
          .single();

        if (error) throw error;
        setShop(mapShopRow(updated));
        return true;
      } catch (err) {
        setMutationError(
          formatSupabaseError(err, "দোকানের সেটিংস আপডেট করা যায়নি।")
        );
        return false;
      }
    },
    [shop]
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setShop(null);
    setData(EMPTY_DATA);
    setMutationError(null);
    setAuthStatus("unauthenticated");
  }, []);

  const value = useMemo<PharmacyContextValue>(
    () => ({
      authStatus,
      isHydrated: authStatus === "ready" && Boolean(shop),
      errorMessage,
      mutationError,
      clearMutationError,
      todayISO,
      shop,
      medicines: data.medicines,
      patients: data.patients,
      cashbook: data.cashbook,
      expiryReturns: data.expiryReturns,
      shortList: data.shortList,
      customerDues: data.customerDues,
      supplierBills: data.supplierBills,
      adjustMedicineStock,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      addExpiryReturn,
      settleExpiryReturn,
      deleteExpiryReturn,
      addShortListItem,
      incrementShortListCount,
      toggleShortListStatus,
      deleteShortListItem,
      addCustomerDue,
      recordCustomerPayment,
      deleteCustomerDue,
      addSupplierBill,
      recordSupplierPayment,
      deleteSupplierBill,
      markPatientRefilled,
      addPatient,
      deletePatient,
      addCashbookEntry,
      deleteCashbookEntry,
      updateShopSettings,
      signOut,
      refreshData,
    }),
    [
      authStatus,
      errorMessage,
      mutationError,
      clearMutationError,
      todayISO,
      shop,
      data,
      adjustMedicineStock,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      addExpiryReturn,
      settleExpiryReturn,
      deleteExpiryReturn,
      addShortListItem,
      incrementShortListCount,
      toggleShortListStatus,
      deleteShortListItem,
      addCustomerDue,
      recordCustomerPayment,
      deleteCustomerDue,
      addSupplierBill,
      recordSupplierPayment,
      deleteSupplierBill,
      markPatientRefilled,
      addPatient,
      deletePatient,
      addCashbookEntry,
      deleteCashbookEntry,
      updateShopSettings,
      signOut,
      refreshData,
    ]
  );

  return (
    <PharmacyContext.Provider value={value}>
      {children}
    </PharmacyContext.Provider>
  );
}

export function usePharmacy(): PharmacyContextValue {
  const ctx = useContext(PharmacyContext);
  if (!ctx) {
    throw new Error("usePharmacy must be used within a PharmacyProvider");
  }
  return ctx;
}
