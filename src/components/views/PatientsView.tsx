"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Phone, Plus, Trash2 } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatBanglaDate } from "@/lib/dates";
import {
  buildWhatsAppRefillUrl,
  formatNumberBN,
  normalizePhoneDigits,
} from "@/lib/format";
import { getPatientRefillStatus } from "@/lib/pharmacyStatus";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

type PatientFilter = "due" | "all";

const FILTER_OPTIONS: { id: PatientFilter; label: string }[] = [
  { id: "due", label: "আজকের রিফিল" },
  { id: "all", label: "সব রোগী" },
];

/**
 * Regular patients list with dynamic shop WhatsApp refill reminders, refill check-off, and delete.
 */
export function PatientsView() {
  const {
    isHydrated,
    todayISO,
    shop,
    patients,
    markPatientRefilled,
    addPatient,
    deletePatient,
  } = usePharmacy();

  const shopName = shop?.shopName ?? "আমার ফার্মেসি";
  const countryCode = shop?.countryCode ?? "88";

  const [filter, setFilter] = useState<PatientFilter>("due");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [medicineName, setMedicineName] = useState("");
  const [cycleDays, setCycleDays] = useState("30");
  const [lastPurchaseDate, setLastPurchaseDate] = useState("");

  const openModal = () => {
    setLastPurchaseDate(todayISO || "2026-12-05");
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMed = medicineName.trim();
    const cleanPhone = normalizePhoneDigits(phone);

    if (!trimmedName || !trimmedMed || cleanPhone.length < 10) return;

    setSubmitting(true);
    const ok = await addPatient({
      name: trimmedName,
      phone: cleanPhone,
      medicineName: trimmedMed,
      cycleDays: Math.max(1, Math.round(Number(cycleDays) || 30)),
      lastPurchaseDate: lastPurchaseDate || todayISO,
    });
    setSubmitting(false);

    if (ok) {
      setName("");
      setPhone("");
      setMedicineName("");
      setCycleDays("30");
      setModalOpen(false);
    }
  };

  const filteredPatients = useMemo(() => {
    if (!isHydrated) return [];

    return patients
      .map((patient) => ({
        patient,
        refill: getPatientRefillStatus(patient, todayISO),
      }))
      .filter(({ refill }) => (filter === "due" ? refill.isDueSoon : true))
      .sort((a, b) => a.refill.daysUntilRefill - b.refill.daysUntilRefill);
  }, [isHydrated, patients, filter, todayISO]);

  if (!isHydrated) {
    return (
      <div className="space-y-3">
        <div className="h-10 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
        <div className="h-32 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-32 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            নিয়মিত রোগী
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 tabular-nums">
            মোট {formatNumberBN(patients.length)}জন রোগী নিবন্ধিত
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>নতুন রোগী</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-[#059669] bg-emerald-50 text-[#059669]"
                  : "border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {patients.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              এখনো কোনো ডেটা যোগ করা হয়নি
            </p>
            <p className="mt-1 text-xs text-slate-500">
              নিয়মিত রোগীর তথ্য যোগ করে ১-ক্লিক WhatsApp রিফিল রিমাইন্ডার চালু করুন।
            </p>
            <button
              type="button"
              onClick={openModal}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>রোগী যোগ করুন</span>
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              এই মুহূর্তে কারো রিফিল বাকি নেই
            </p>
            <p className="mt-1 text-xs text-slate-500">
              সব নিয়মিত রোগী দেখতে &apos;সব রোগী&apos; ট্যাবে ক্লিক করুন।
            </p>
          </div>
        ) : (
          filteredPatients.map(({ patient, refill }) => {
            const refilledToday = patient.lastPurchaseDate === todayISO;

            return (
              <article
                key={patient.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-semibold text-slate-900">
                      {patient.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span>{patient.phone}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${refill.badgeClass}`}
                    >
                      {refill.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void deletePatient(patient.id)}
                      aria-label={`${patient.name} মুছে ফেলুন`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">
                      ওষুধ: {patient.medicineName}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      চক্র: {formatNumberBN(patient.cycleDays)} দিন
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                    শেষ ক্রয়: {formatBanglaDate(patient.lastPurchaseDate)}
                  </p>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <a
                    href={buildWhatsAppRefillUrl(
                      patient.name,
                      patient.phone,
                      patient.medicineName,
                      shopName,
                      countryCode
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void markPatientRefilled(patient.id)}
                    disabled={refilledToday}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                      refilledToday
                        ? "cursor-default border-emerald-200 bg-emerald-50 text-[#059669]"
                        : "border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                    <span>
                      {refilledToday ? "আজই সম্পন্ন" : "রিফিল হয়েছে"}
                    </span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      <BottomSheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="নতুন রোগী যোগ করুন"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              রোগীর নাম *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: মো. জসিম উদ্দিন"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              মোবাইল নম্বর (WhatsApp +{countryCode}) *
            </label>
            <input
              type="tel"
              required
              pattern="[0-9+\-\s]{10,15}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={countryCode === "91" ? "98XXXXXXXX" : "017XXXXXXXX"}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              নিয়মিত ওষুধের নাম *
            </label>
            <input
              type="text"
              required
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="যেমন: Comet 500mg"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                রিফিল চক্র (দিন) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={cycleDays}
                onChange={(e) => setCycleDays(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                শেষ কেনার তারিখ *
              </label>
              <input
                type="date"
                required
                value={lastPurchaseDate}
                onChange={(e) => setLastPurchaseDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      </BottomSheetModal>
    </div>
  );
}
