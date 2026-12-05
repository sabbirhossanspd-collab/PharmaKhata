"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Mail } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Shop } from "@/types/pharmacy";

interface ResetPasswordModalProps {
  shop: Shop;
  ownerEmail?: string;
  open: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

/**
 * Allows Super Admin to set a temporary password directly or trigger a password reset email.
 */
export function ResetPasswordModal({
  shop,
  ownerEmail,
  open,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState("");
  const [busyMode, setBusyMode] = useState<"password" | "email" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSetPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    setErrorMsg(null);
    setBusyMode("password");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.functions.invoke<{
        ok?: boolean;
        error?: string;
      }>("admin-owner-ops", {
        body: {
          action: "set_password",
          userId: shop.ownerId,
          newPassword,
        },
      });

      if (error || !data?.ok) {
        setErrorMsg(error?.message || data?.error || "পাসওয়ার্ড পরিবর্তন করা যায়নি।");
        return;
      }

      onSuccess(`${shop.shopName}-এর নতুন টেম্পোরারি পাসওয়ার্ড সেট হয়েছে।`);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "পাসওয়ার্ড পরিবর্তন করা যায়নি।"
      );
    } finally {
      setBusyMode(null);
    }
  };

  const handleSendResetEmail = async () => {
    if (!ownerEmail) return;
    setErrorMsg(null);
    setBusyMode("email");

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.functions.invoke<{
        ok?: boolean;
        error?: string;
      }>("admin-owner-ops", {
        body: {
          action: "send_reset_email",
          email: ownerEmail,
          redirectTo: `${window.location.origin}/login`,
        },
      });

      if (error || !data?.ok) {
        setErrorMsg(
          error?.message || data?.error || "রিসেট ইমেইল পাঠানো যায়নি।"
        );
        return;
      }

      onSuccess(`${ownerEmail} ঠিকানায় পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে।`);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "রিসেট ইমেইল পাঠানো যায়নি।"
      );
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title="মালিকের পাসওয়ার্ড রিসেট"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
          <p className="font-semibold text-slate-900">{shop.shopName}</p>
          <p className="mt-0.5 text-slate-500">
            ইমেইল: {ownerEmail || "পাওয়া যায়নি"}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSetPassword} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              নতুন টেম্পোরারি পাসওয়ার্ড সেট করুন *
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="কমপক্ষে ৬ অক্ষর (যেমন: pharma123)"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm text-slate-900 focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busyMode !== null}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {busyMode === "password"
                ? "আপডেট হচ্ছে..."
                : "টেম্পোরারি পাসওয়ার্ড সেট করুন"}
            </span>
          </button>
        </form>

        {ownerEmail && (
          <div className="border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              disabled={busyMode !== null}
              onClick={() => void handleSendResetEmail()}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <Mail className="h-3.5 w-3.5 text-slate-500" />
              <span>
                {busyMode === "email"
                  ? "ইমেইল পাঠানো হচ্ছে..."
                  : "অথবা পাসওয়ার্ড রিসেট ইমেইল পাঠান"}
              </span>
            </button>
          </div>
        )}
      </div>
    </BottomSheetModal>
  );
}
