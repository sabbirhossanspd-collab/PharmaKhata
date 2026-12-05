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
import { createStarterShopSeed } from "@/lib/seed";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type ShopRow = Database["public"]["Tables"]["shops"]["Row"];
type MedicineRow = Database["public"]["Tables"]["medicines"]["Row"];
type PatientRow = Database["public"]["Tables"]["patients"]["Row"];
type CashbookRow = Database["public"]["Tables"]["cashbook_entries"]["Row"];

export type AuthStatus = "loading" | "unauthenticated" | "ready" | "error";

interface UpdateShopInput {
  name: string;
  currency: CurrencySymbol;
  whatsappCountryCode: WhatsAppCountryCode;
}

interface PharmacyContextValue {
  authStatus: AuthStatus;
  isHydrated: boolean;
  errorMessage: string | null;
  todayISO: string;
  shop: Shop | null;
  medicines: Medicine[];
  patients: Patient[];
  cashbook: CashbookEntry[];
  adjustMedicineStock: (id: string, delta: number) => Promise<void>;
  addMedicine: (medicine: Omit<Medicine, "id" | "shopId">) => Promise<void>;
  markPatientRefilled: (id: string) => Promise<void>;
  addPatient: (patient: Omit<Patient, "id" | "shopId">) => Promise<void>;
  addCashbookEntry: (entry: Omit<CashbookEntry, "id" | "shopId">) => Promise<void>;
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

function mapShopRow(row: ShopRow): Shop {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    ownerName: row.owner_name ?? undefined,
    phone: row.phone ?? undefined,
    currency: row.currency === "₹" ? "₹" : "৳",
    whatsappCountryCode: row.whatsapp_country_code === "91" ? "91" : "88",
    isActive: row.is_active,
    subscriptionEnd: row.subscription_end,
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
 * Central Supabase-backed pharmacy state scoped to the authenticated user's shop_id.
 */
export function PharmacyProvider({ children }: { children: ReactNode }) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [todayISO, setTodayISO] = useState<string>("");
  const [shop, setShop] = useState<Shop | null>(null);
  const [data, setData] = useState<PharmacyData>(EMPTY_DATA);

  const loadForUser = useCallback(async (user: User | null) => {
    const today = toLocalISODate(new Date());
    setTodayISO(today);

    if (!user) {
      setShop(null);
      setData(EMPTY_DATA);
      setErrorMessage(null);
      setAuthStatus("unauthenticated");
      return;
    }

    try {
      const supabase = getSupabaseBrowserClient();
      setErrorMessage(null);

      const { data: existingShop, error: shopError } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (shopError) throw shopError;

      let resolvedShopRow = existingShop;

      // Auto-provision shop & starter records on the owner's very first sign-in.
      if (!resolvedShopRow) {
        const meta = user.user_metadata as
          | {
              pharmacy_name?: string;
              owner_name?: string;
              phone?: string;
            }
          | undefined;

        const { data: createdShop, error: createError } = await supabase
          .from("shops")
          .insert({
            owner_id: user.id,
            name: meta?.pharmacy_name?.trim() || "রহমান ফার্মেসি",
            owner_name: meta?.owner_name?.trim() || null,
            phone: meta?.phone?.trim() || null,
            currency: "৳",
            whatsapp_country_code: "88",
            is_active: true,
          })
          .select("*")
          .single();

        if (createError) throw createError;
        resolvedShopRow = createdShop;

        const seed = createStarterShopSeed(createdShop.id, today);
        await Promise.all([
          supabase.from("medicines").insert(seed.medicines),
          supabase.from("patients").insert(seed.patients),
          supabase.from("cashbook_entries").insert(seed.cashbook),
        ]);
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
          .from("cashbook_entries")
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
        err instanceof Error
          ? err.message
          : "ডাটাবেজ থেকে তথ্য লোড করা যায়নি।"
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
        } = await supabase.auth.getSession();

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
            err instanceof Error
              ? err.message
              : "Supabase সংযোগ শুরু করা যায়নি।"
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
    const supabase = getSupabaseBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    await loadForUser(session?.user ?? null);
  }, [loadForUser]);

  const adjustMedicineStock = useCallback(
    async (id: string, delta: number) => {
      if (!shop) return;
      const target = data.medicines.find((m) => m.id === id);
      if (!target) return;

      const previousStock = target.stock;
      const nextStock = Math.max(0, previousStock + delta);

      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === id ? { ...m, stock: nextStock } : m
        ),
      }));

      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("medicines")
        .update({ stock: nextStock })
        .eq("id", id)
        .eq("shop_id", shop.id);

      if (error) {
        setData((prev) => ({
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === id ? { ...m, stock: previousStock } : m
          ),
        }));
      }
    },
    [shop, data.medicines]
  );

  const addMedicine = useCallback(
    async (medicine: Omit<Medicine, "id" | "shopId">) => {
      if (!shop) return;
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

      if (error || !inserted) return;
      setData((prev) => ({
        ...prev,
        medicines: [mapMedicineRow(inserted), ...prev.medicines],
      }));
    },
    [shop]
  );

  const markPatientRefilled = useCallback(
    async (id: string) => {
      if (!shop) return;
      const today = toLocalISODate(new Date());
      const target = data.patients.find((p) => p.id === id);
      if (!target) return;

      const prevDate = target.lastPurchaseDate;
      setData((prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === id ? { ...p, lastPurchaseDate: today } : p
        ),
      }));

      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("patients")
        .update({ last_purchase_date: today })
        .eq("id", id)
        .eq("shop_id", shop.id);

      if (error) {
        setData((prev) => ({
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === id ? { ...p, lastPurchaseDate: prevDate } : p
          ),
        }));
      }
    },
    [shop, data.patients]
  );

  const addPatient = useCallback(
    async (patient: Omit<Patient, "id" | "shopId">) => {
      if (!shop) return;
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

      if (error || !inserted) return;
      setData((prev) => ({
        ...prev,
        patients: [mapPatientRow(inserted), ...prev.patients],
      }));
    },
    [shop]
  );

  const addCashbookEntry = useCallback(
    async (entry: Omit<CashbookEntry, "id" | "shopId">) => {
      if (!shop) return;
      const supabase = getSupabaseBrowserClient();
      const { data: inserted, error } = await supabase
        .from("cashbook_entries")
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

      if (error || !inserted) return;
      setData((prev) => ({
        ...prev,
        cashbook: [mapCashbookRow(inserted), ...prev.cashbook],
      }));
    },
    [shop]
  );

  const updateShopSettings = useCallback(
    async (input: UpdateShopInput): Promise<boolean> => {
      if (!shop) return false;
      const supabase = getSupabaseBrowserClient();
      const { data: updated, error } = await supabase
        .from("shops")
        .update({
          name: input.name.trim() || shop.name,
          currency: input.currency,
          whatsapp_country_code: input.whatsappCountryCode,
        })
        .eq("id", shop.id)
        .eq("owner_id", shop.ownerId)
        .select("*")
        .single();

      if (error || !updated) return false;
      setShop(mapShopRow(updated));
      return true;
    },
    [shop]
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setShop(null);
    setData(EMPTY_DATA);
    setAuthStatus("unauthenticated");
  }, []);

  const value = useMemo<PharmacyContextValue>(
    () => ({
      authStatus,
      isHydrated: authStatus === "ready" && Boolean(shop),
      errorMessage,
      todayISO,
      shop,
      medicines: data.medicines,
      patients: data.patients,
      cashbook: data.cashbook,
      adjustMedicineStock,
      addMedicine,
      markPatientRefilled,
      addPatient,
      addCashbookEntry,
      updateShopSettings,
      signOut,
      refreshData,
    }),
    [
      authStatus,
      errorMessage,
      todayISO,
      shop,
      data,
      adjustMedicineStock,
      addMedicine,
      markPatientRefilled,
      addPatient,
      addCashbookEntry,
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
