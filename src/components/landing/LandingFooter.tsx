import Link from "next/link";
import { MessageCircle, Star } from "lucide-react";
import { buildAdminWhatsAppUrl } from "@/lib/format";
import { PharmaLogo } from "./PharmaLogo";

interface LandingFooterProps {
  onOpenReview?: () => void;
}

const WHATSAPP_CONTACT_URL = buildAdminWhatsAppUrl(
  "আসসালামু আলাইকুম, আমি PharmaKhata সম্পর্কে জানতে চাই।"
);

/**
 * Clean landing page footer with Review CTA, App Preview link, and WhatsApp support CTA.
 */
export function LandingFooter({ onOpenReview }: LandingFooterProps) {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-2">
          <PharmaLogo />
          <p className="text-xs leading-relaxed text-slate-500">
            বাংলাদেশের স্থানীয় ফার্মেসির এক্সপায়ারি, রোগী ও দৈনিক হিসাব ব্যবস্থাপনার স্মার্ট ডিজিটাল খাতা।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenReview && (
            <button
              type="button"
              onClick={onOpenReview}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100/80 active:scale-[0.98]"
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              <span>রিভিউ দিন</span>
            </button>
          )}

          <Link
            href="/app"
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            অ্যাপ প্রিভিউ
          </Link>

          <a
            href={WHATSAPP_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2.1} />
            <span>WhatsApp-এ যোগাযোগ করুন</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
