"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Shop } from "@/types/pharmacy";

interface DeleteShopModalProps {
  shop: Shop;
  open: boolean;
  onClose: () => void;
  onDeleted: (shopId: string) => void;
}

/**
 * Confirmation modal to permanently delete a shop (and test owner auth account) via Edge Function.
 */
export function DeleteShopModal({
  shop,
  open,
  onClose,
  onDeleted,
}: DeleteShopModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    setErrorMsg(null);
    setDeleting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.functions.invoke<{
        ok?: boolean;
        error?: string;
      }>("admin-owner-ops", {
        body: {
          action: "delete_shop",
          shopId: shop.id,
          ownerId: shop.ownerId,
        },
      });

      if (error || !data?.ok) {
        setErrorMsg(error?.message || data?.error || "ফার্মেসি মুছে ফেলা যায়নি।");
        return;
      }

      onDeleted(shop.id);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "ফার্মেসি মুছে ফেলা যায়নি।"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <BottomSheetModal open={open} onClose={onClose} title="ফার্মেসি মুছে ফেলুন">
      <div className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div className="text-xs leading-relaxed text-red-900">
            <p className="font-semibold">
              আপনি কি নিশ্চিতভাবে &ldquo;{shop.shopName}&rdquo; মুছে ফেলতে চান?
            </p>
            <p className="mt-1 text-red-700">
              এটি মুছে ফেললে এই দোকানের সব ওষুধ, রোগী এবং হিসাবের রেকর্ড স্থায়ীভাবে মুছে যাবে। এটি আর ফিরিয়ে আনা যাবে না।
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="h-11 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            বাতিল করুন
          </button>
          <button
            type="button"
            onClick={() => void handleConfirmDelete()}
            disabled={deleting}
            className="h-11 rounded-xl bg-red-600 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, স্থায়ীভাবে মুছুন"}
          </button>
        </div>
      </div>
    </BottomSheetModal>
  );
}
