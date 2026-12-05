"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  CashbookEntry,
  Medicine,
  Patient,
  PharmacyData,
} from "@/types/pharmacy";
import { toLocalISODate } from "@/lib/dates";
import { createSeedData } from "@/lib/seed";

const STORAGE_KEY = "pharmakhata_data_v1";

interface StoreSnapshot {
  isHydrated: boolean;
  todayISO: string;
  data: PharmacyData;
}

const EMPTY_DATA: PharmacyData = {
  medicines: [],
  patients: [],
  cashbook: [],
};

const SERVER_SNAPSHOT: StoreSnapshot = {
  isHydrated: false,
  todayISO: "",
  data: EMPTY_DATA,
};

let clientSnapshot: StoreSnapshot | null = null;
const listeners = new Set<() => void>();

function isValidPharmacyData(value: unknown): value is PharmacyData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PharmacyData>;
  return (
    Array.isArray(candidate.medicines) &&
    Array.isArray(candidate.patients) &&
    Array.isArray(candidate.cashbook)
  );
}

function readOrSeedClientData(todayISO: string): PharmacyData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (isValidPharmacyData(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable or corrupted.
  }

  const seeded = createSeedData(todayISO);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage quota errors in private mode.
  }
  return seeded;
}

function getClientSnapshot(): StoreSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  if (!clientSnapshot) {
    const todayISO = toLocalISODate(new Date());
    clientSnapshot = {
      isHydrated: true,
      todayISO,
      data: readOrSeedClientData(todayISO),
    };
  }

  return clientSnapshot;
}

function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const todayISO = toLocalISODate(new Date());
    clientSnapshot = {
      isHydrated: true,
      todayISO,
      data: readOrSeedClientData(todayISO),
    };
    listeners.forEach((cb) => cb());
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateClientStore(updater: (prev: PharmacyData) => PharmacyData) {
  const current = getClientSnapshot();
  const nextData = updater(current.data);
  const todayISO = toLocalISODate(new Date());

  clientSnapshot = {
    isHydrated: true,
    todayISO,
    data: nextData,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
  } catch {
    // Ignore storage write errors.
  }

  listeners.forEach((cb) => cb());
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

interface PharmacyContextValue {
  isHydrated: boolean;
  todayISO: string;
  medicines: Medicine[];
  patients: Patient[];
  cashbook: CashbookEntry[];
  adjustMedicineStock: (id: string, delta: number) => void;
  addMedicine: (medicine: Omit<Medicine, "id">) => void;
  markPatientRefilled: (id: string) => void;
  addPatient: (patient: Omit<Patient, "id">) => void;
  addCashbookEntry: (entry: Omit<CashbookEntry, "id">) => void;
  resetDemoData: () => void;
}

const PharmacyContext = createContext<PharmacyContextValue | null>(null);

/**
 * Central client state persisted in localStorage via useSyncExternalStore for hydration safety.
 */
export function PharmacyProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const adjustMedicineStock = useCallback((id: string, delta: number) => {
    updateClientStore((prev) => ({
      ...prev,
      medicines: prev.medicines.map((med) =>
        med.id === id ? { ...med, stock: Math.max(0, med.stock + delta) } : med
      ),
    }));
  }, []);

  const addMedicine = useCallback((medicine: Omit<Medicine, "id">) => {
    updateClientStore((prev) => ({
      ...prev,
      medicines: [{ ...medicine, id: generateId("med") }, ...prev.medicines],
    }));
  }, []);

  const markPatientRefilled = useCallback((id: string) => {
    const today = toLocalISODate(new Date());
    updateClientStore((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) =>
        patient.id === id ? { ...patient, lastPurchaseDate: today } : patient
      ),
    }));
  }, []);

  const addPatient = useCallback((patient: Omit<Patient, "id">) => {
    updateClientStore((prev) => ({
      ...prev,
      patients: [{ ...patient, id: generateId("pat") }, ...prev.patients],
    }));
  }, []);

  const addCashbookEntry = useCallback((entry: Omit<CashbookEntry, "id">) => {
    updateClientStore((prev) => ({
      ...prev,
      cashbook: [{ ...entry, id: generateId("cash") }, ...prev.cashbook],
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const today = toLocalISODate(new Date());
    updateClientStore(() => createSeedData(today));
  }, []);

  const value = useMemo<PharmacyContextValue>(
    () => ({
      isHydrated: snapshot.isHydrated,
      todayISO: snapshot.todayISO,
      medicines: snapshot.data.medicines,
      patients: snapshot.data.patients,
      cashbook: snapshot.data.cashbook,
      adjustMedicineStock,
      addMedicine,
      markPatientRefilled,
      addPatient,
      addCashbookEntry,
      resetDemoData,
    }),
    [
      snapshot,
      adjustMedicineStock,
      addMedicine,
      markPatientRefilled,
      addPatient,
      addCashbookEntry,
      resetDemoData,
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
