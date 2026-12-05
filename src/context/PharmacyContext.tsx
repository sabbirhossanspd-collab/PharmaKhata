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
  CashbookEntry,
  CurrencySymbol,
  Medicine,
  Patient,
  PharmacyData,
  Shop,
  WhatsAppCountryCode,
} from "@/types/pharmacy";
import type { Database } from "@/types/database";
import { toLocalISODate } from "@/lib/dates";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type ShopRow = Database["public"]["Tables"]["shops"]["Row"];
type MedicineRow = Database["public"]["Tables"]["medicines"]["Row"];
type PatientRow = Database["public"]["Tables"]["patients"]["Row"];
type CashbookRow = Database["public"]["Tables"]["cashbook"]["Row"];

export type AuthStatus = "loading" | "unauthenticated" | "ready" | "error";

interface UpdateShopInput {
  shopName: string;
  currencySymbol: CurrencySymbol;
  countryCode: WhatsAppCountryCode;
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
  adjustMedicineStock: (id: string, delta: number) => Promise<void>;
  addMedicine: (medicine: Omit<Medicine, "id" | "shopId">) => Promise<boolean>;
  deleteMedicine: (id: string) => Promise<void>;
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
    countryCode: row.country_code === "91" ? "91" : "88",
    currencySymbol: row.currency_symbol === "₹" ? "₹" : "৳",
    language: row.language === "en" ? "en" : "bn",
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
    company: row.company ?? undefined,
    purchasePrice: Number(row.purchase_price),
    sellPrice: Number(row.sell_price),
    stock: row.stock,
    expiryDate: row.expiry_date,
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
            is_active: true,
          })
          .select("*")
          .single();

        if (createError) throw createError;
        resolvedShopRow = createdShop;
      }

      const mappedShop = mapShopRow(resolvedShopRow);
      setShop(mappedShop);

      if (!mappedShop.isActive) {
        setData(EMPTY_DATA);
        setAuthStatus("ready");
        return;
      }

      const [medsRes, patientsRes, cashRes] = await Promise.all([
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
      ]);

      if (medsRes.error) throw medsRes.error;
      if (patientsRes.error) throw patientsRes.error;
      if (cashRes.error) throw cashRes.error;

      setData({
        medicines: (medsRes.data ?? []).map(mapMedicineRow),
        patients: (patientsRes.data ?? []).map(mapPatientRow),
        cashbook: (cashRes.data ?? []).map(mapCashbookRow),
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
      const nextStock = Math.max(0, previousStock + delta);

      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === id ? { ...m, stock: nextStock } : m
        ),
      }));

      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("medicines")
          .update({ stock: nextStock })
          .eq("id", id)
          .eq("shop_id", shop.id);

        if (error) throw error;
      } catch (err) {
        setData((prev) => ({
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === id ? { ...m, stock: previousStock } : m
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
    async (medicine: Omit<Medicine, "id" | "shopId">): Promise<boolean> => {
      if (!shop) return false;
      setMutationError(null);

      try {
        const supabase = getSupabaseBrowserClient();
        const { data: inserted, error } = await supabase
          .from("medicines")
          .insert({
            shop_id: shop.id,
            name: medicine.name,
            company: medicine.company || null,
            purchase_price: medicine.purchasePrice,
            sell_price: medicine.sellPrice,
            stock: medicine.stock,
            expiry_date: medicine.expiryDate,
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
      adjustMedicineStock,
      addMedicine,
      deleteMedicine,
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
      deleteMedicine,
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
