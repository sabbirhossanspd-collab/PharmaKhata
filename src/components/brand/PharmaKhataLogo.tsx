import Image from "next/image";
import Link from "next/link";

interface PharmaKhataLogoProps {
  href?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

/**
 * PharmaKhata official brand icon (extracted from user's brand logo).
 */
export function PharmaKhataIcon({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/logo-icon.png"
      alt="PharmaKhata"
      width={72}
      height={72}
      priority
      className={`rounded-[9px] object-contain ${className}`}
    />
  );
}

/**
 * Full PharmaKhata brand lockup: official icon mark + bold "PharmaKhata" + tagline.
 */
export function PharmaKhataLogo({
  href = "/",
  subtitle = "SMART PHARMACY MANAGEMENT",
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
            className="text-[18px] font-extrabold leading-none tracking-[-0.03em] text-[#0B1B2B]"
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
          >
            Pharma<span className="text-[#008B55]">Khata</span>
          </span>
          {subtitle && (
            <span
              className="mt-0.5 text-[8.5px] font-semibold leading-none tracking-[0.12em] text-slate-500 uppercase"
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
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
