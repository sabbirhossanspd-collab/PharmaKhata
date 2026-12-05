"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, PlusSquare, Share, Smartphone } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface InstallAppButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "nav";
  className?: string;
  showIcon?: boolean;
}

function detectIsIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIPadOS =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

function detectIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

/**
 * Reusable PWA install trigger with beforeinstallprompt support and 2-step Bangla modal fallback.
 */
export function InstallAppButton({
  label = "অ্যাপ ইনস্টল করুন",
  variant = "secondary",
  className = "",
  showIcon = true,
}: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"ios" | "installed" | "manual">(
    "manual"
  );
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setJustInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setJustInstalled(true);
      }
      return;
    }

    if (justInstalled || detectIsStandalone()) {
      setModalMode("installed");
    } else if (detectIsIOS()) {
      setModalMode("ios");
    } else {
      setModalMode("manual");
    }
    setModalOpen(true);
  };

  const variantClasses =
    variant === "primary"
      ? "min-h-[48px] rounded-xl bg-[#059669] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
      : variant === "nav"
        ? "min-h-[38px] rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
        : "min-h-[48px] rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:bg-slate-50";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 transition active:scale-[0.98] ${variantClasses} ${className}`}
      >
        {showIcon &&
          (variant === "nav" ? (
            <Download className="h-3.5 w-3.5" strokeWidth={2.1} />
          ) : (
            <Smartphone className="h-4 w-4 text-[#059669]" strokeWidth={2} />
          ))}
        <span>{justInstalled ? "অ্যাপ ইনস্টল হয়েছে" : label}</span>
      </button>

      <BottomSheetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "installed"
            ? "PharmaKhata ইনস্টল করা আছে"
            : "ফোনে PharmaKhata ইনস্টল করুন"
        }
      >
        {modalMode === "installed" ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              <div className="text-xs leading-relaxed text-slate-700">
                <p className="font-semibold text-slate-900">
                  অ্যাপটি ইতিমধ্যেই আপনার ডিভাইসে ইনস্টল করা আছে!
                </p>
                <p className="mt-1 text-slate-600">
                  ফোনের হোম স্ক্রিন থেকে অথবা নিচের বাটনে চাপ দিয়ে সরাসরি ফার্মেসি অ্যাপ ব্যবহার করতে পারেন।
                </p>
              </div>
            </div>

            <Link
              href="/app"
              onClick={() => setModalOpen(false)}
              className="flex h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              অ্যাপ খুলুন
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-600">
              Play Store ছাড়াই মাত্র <strong className="font-semibold text-slate-800">~১ মেগাবাইট</strong> সাইজে আপনার ফোনের হোম স্ক্রিনে PharmaKhata যোগ করুন:
            </p>

            <ol className="space-y-2.5">
              <li className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#059669] text-xs font-bold text-white tabular-nums">
                  ১
                </span>
                <div className="text-xs leading-relaxed text-slate-700">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <Share className="h-3.5 w-3.5 text-[#059669]" />
                    <span>
                      {modalMode === "ios"
                        ? "Safari-এর নিচে Share বাটনে ট্যাপ করুন"
                        : "ব্রাউজারের Share বা Menu (⋮) বাটনে ট্যাপ করুন"}
                    </span>
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    {modalMode === "ios"
                      ? "স্ক্রিনের নিচের বারে তীর চিহ্নযুক্ত Share আইকন দেখতে পাবেন।"
                      : "উপরের ডান কোণে বা নিচে ব্রাউজার মেনু ওপেন করুন।"}
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#059669] text-xs font-bold text-white tabular-nums">
                  ২
                </span>
                <div className="text-xs leading-relaxed text-slate-700">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <PlusSquare className="h-3.5 w-3.5 text-[#059669]" />
                    <span>
                      {modalMode === "ios"
                        ? '"Add to Home Screen" সিলেক্ট করুন'
                        : '"Add to Home Screen" বা "Install app" চাপুন'}
                    </span>
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    তারপর উপরের ডানদিকে <strong>Add</strong> চাপলেই অ্যাপ আইকন চলে আসবে।
                  </p>
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              বুঝেছি
            </button>
          </div>
        )}
      </BottomSheetModal>
    </>
  );
}
