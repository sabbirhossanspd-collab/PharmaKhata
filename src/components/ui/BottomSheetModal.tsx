"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface BottomSheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Refined mobile-first bottom-sheet drawer (rounded-t-3xl with drag handle) and centered modal on desktop.
 */
export function BottomSheetModal({
  open,
  onClose,
  title,
  children,
}: BottomSheetModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/35 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="animate-tab-enter relative z-10 w-full max-w-md rounded-t-3xl border border-[#E2E8F0] bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 font-sans leading-relaxed antialiased sm:rounded-2xl sm:pb-5 sm:pt-4">
        <div className="mx-auto mb-3.5 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 active:scale-95"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-4 max-h-[76dvh] overflow-y-auto pr-0.5">
          {children}
        </div>
      </div>
    </div>
  );
}
