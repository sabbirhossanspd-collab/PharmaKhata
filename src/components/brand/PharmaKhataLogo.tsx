import Link from "next/link";

interface PharmaKhataLogoProps {
  href?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Minimalist PharmaKhata brand mark: rounded emerald square (rx="10"),
 * white ledger page outline with a subtle medical plus (+) inside,
 * paired with bold "Pharma" (#0F172A) + "Khata" (#059669) wordmark.
 */
export function PharmaKhataIcon({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#059669" />
      <path
        d="M13.5 9.5H24.25L28.5 13.75V29C28.5 30.1046 27.6046 31 26.5 31H13.5C12.3954 31 11.5 30.1046 11.5 29V11.5C11.5 10.3954 12.3954 9.5 13.5 9.5Z"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M24 9.75V14H28.25"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 17.25V25.25M16 21.25H24"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PharmaKhataLogo({
  href = "/",
  subtitle,
  compact = false,
  className = "",
}: PharmaKhataLogoProps) {
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <PharmaKhataIcon
        className={compact ? "h-7 w-7 shrink-0" : "h-9 w-9 shrink-0"}
      />
      {!compact && (
        <span className="flex flex-col">
          <span
            className="text-[17px] font-bold leading-tight tracking-[-0.03em] text-[#0F172A]"
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
          >
            Pharma<span className="text-[#059669]">Khata</span>
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium leading-tight text-slate-500">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
    >
      {content}
    </Link>
  );
}
