"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { formatDisplayDate } from "@/lib/dates";
import {
  buildWhatsAppRefillUrl,
  formatNumberLocale,
  normalizePhoneDigits,
} from "@/lib/format";
import { getPatientRefillStatus } from "@/lib/pharmacyStatus";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

type PatientFilter = "due" | "all";

/**
 * Refined regular patients view with segmented toggle, breathable cards,
 * inline WhatsApp refill reminders, EN/বাংলা i18n, and bottom-sheet drawer.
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

  const lang = shop?.language ?? "bn";
  const isEn = lang === "en";
  const shopName = shop?.shopName ?? (isEn ? "My Pharmacy" : "আমার ফার্মেসি");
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
        refill: getPatientRefillStatus(patient, todayISO, lang),
      }))
      .filter(({ refill }) => (filter === "due" ? refill.isDueSoon : true))
      .sort((a, b) => a.refill.daysUntilRefill - b.refill.daysUntilRefill);
  }, [isHydrated, patients, filter, todayISO, lang]);

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        <div className="h-10 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  const filterOptions: { id: PatientFilter; label: string }[] = [
    { id: "due", label: isEn ? "Due Refills" : "আজকের রিফিল" },
    { id: "all", label: isEn ? "All Patients" : "সব রোগী" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            {isEn ? "Regular Patients" : "নিয়মিত রোগী"}
          </h2>
          <p className="text-xs text-[#64748B] tabular-nums">
            {isEn
              ? `${formatNumberLocale(patients.length, lang)} registered patients`
              : `মোট ${formatNumberLocale(patients.length, lang)}জন রোগী নিবন্ধিত`}
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>{isEn ? "Add Patient" : "নতুন রোগী"}</span>
        </button>
      </div>

      {/* Apple-Style Segmented Toggle */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        {filterOptions.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`flex h-8 items-center justify-center rounded-lg px-3 text-xs font-semibold transition-all ${
                active
                  ? "bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                  : "text-[#64748B] hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {patients.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
              <Users className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              {isEn ? "No patients added yet" : "এখনো কোনো ডেটা যোগ করা হয়নি"}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {isEn
                ? "Add chronic patients to unlock 1-click WhatsApp refill reminders."
                : "নিয়মিত রোগীর তথ্য যোগ করে ১-ক্লিক WhatsApp রিফিল রিমাইন্ডার চালু করুন।"}
            </p>
            <button
              type="button"
              onClick={openModal}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>{isEn ? "Add Patient" : "রোগী যোগ করুন"}</span>
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {isEn
                ? "No refills due right now"
                : "এই মুহূর্তে কারো রিফিল বাকি নেই"}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {isEn
                ? "Switch to 'All Patients' to view every registered patient."
                : "সব নিয়মিত রোগী দেখতে 'সব রোগী' ট্যাবে ক্লিক করুন।"}
            </p>
          </div>
        ) : (
          filteredPatients.map(({ patient, refill }) => {
            const refilledToday = patient.lastPurchaseDate === todayISO;

            return (
              <article
                key={patient.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
                      {patient.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#64748B] tabular-nums">
                      <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                      <span>{patient.phone}</span>
                      <span className="text-slate-300">•</span>
                      <span className="truncate font-medium text-slate-700">
                        {patient.medicineName}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                      {isEn ? "Cycle:" : "চক্র:"}{" "}
                      {formatNumberLocale(patient.cycleDays, lang)}
                      {isEn ? "d" : " দিন"} •{" "}
                      {isEn ? "Last:" : "শেষ ক্রয়:"}{" "}
                      {formatDisplayDate(patient.lastPurchaseDate, lang)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${refill.badgeClass}`}
                    >
                      {refill.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void deletePatient(patient.id)}
                      aria-label={
                        isEn
                          ? `Delete ${patient.name}`
                          : `${patient.name} মুছে ফেলুন`
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <a
                    href={buildWhatsAppRefillUrl(
                      patient.name,
                      patient.phone,
                      patient.medicineName,
                      shopName,
                      countryCode,
                      lang
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void markPatientRefilled(patient.id)}
                    disabled={refilledToday}
                    className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition active:scale-[0.98] ${
                      refilledToday
                        ? "cursor-default border-emerald-200/70 bg-[#ECFDF5] text-[#059669]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.85} />
                    <span>
                      {refilledToday
                        ? isEn
                          ? "Refilled Today"
                          : "আজই সম্পন্ন"
                        : isEn
                          ? "Mark Refilled"
                          : "রিফিল হয়েছে"}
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
        title={isEn ? "Add Regular Patient" : "নতুন রোগী যোগ করুন"}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn ? "Patient Name *" : "রোগীর নাম *"}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                isEn ? "e.g. Md. Jasim Uddin" : "যেমন: মো. জসিম উদ্দিন"
              }
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              {isEn
                ? `Mobile Number (WhatsApp +${countryCode}) *`
                : `মোবাইল নম্বর (WhatsApp +${countryCode}) *`}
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
              {isEn ? "Regular Medicine *" : "নিয়মিত ওষুধের নাম *"}
            </label>
            <input
              type="text"
              required
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="Comet 500mg"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "Refill Cycle (Days) *" : "রিফিল চক্র (দিন) *"}
              </label>
              <input
                type="number"
                required
                min="1"
                value={cycleDays}
                onChange={(e) => setCycleDays(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 tabular-nums focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {isEn ? "Last Purchase *" : "শেষ কেনার তারিখ *"}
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
              {submitting
                ? isEn
                  ? "Saving..."
                  : "সংরক্ষণ হচ্ছে..."
                : isEn
                  ? "Save Patient"
                  : "সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      </BottomSheetModal>
    </div>
  );
}
