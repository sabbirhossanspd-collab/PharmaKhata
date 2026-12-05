import Link from "next/link";

interface PharmaLogoProps {
  href?: string;
  subtitle?: string;
}

/**
 * Shared PharmaKhata brand mark with medical emerald cross badge.
 */
export function PharmaLogo({ href = "/", subtitle }: PharmaLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] rounded-lg"
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#059669] shadow-xs"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
          <rect x="10" y="4" width="4" height="16" rx="1.5" />
          <rect x="4" y="10" width="16" height="4" rx="1.5" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="text-[17px] font-bold leading-tight tracking-tight text-slate-900">
          Pharma<span className="text-[#059669]">Khata</span>
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium leading-tight text-slate-500">
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
