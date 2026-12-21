import Link from "next/link";
import { cn } from "@/lib/utils";

// Monarch mark, traced from the supplied logo asset. The path and viewBox are
// used verbatim so the geometry stays exact at every size.
const MARK_PATH =
  "M22.2573 0H0C7.09701 0 12.8499 5.73265 12.8499 12.8018C12.8499 15.0703 12.2575 17.2005 11.218 19.0478L22.2573 0Z";

// Full GitHub activity ramp, light to dark, across the mark.
const MARK_SHADES = [
  { offset: "0%", color: "#a3b3ff" },
  { offset: "20%", color: "#93a5f5" },
  { offset: "40%", color: "#6a7fd6" },
  { offset: "60%", color: "#43549b" },
  { offset: "80%", color: "#2c3860" },
  { offset: "100%", color: "#202024" },
] as const;

export function Wordmark({
  idPrefix,
  className,
}: {
  idPrefix: string;
  className?: string;
}) {
  const gradientId = `${idPrefix}-mark-gradient`;

  return (
    <Link
      href="/"
      aria-label="Monarch home"
      className={cn(
        "group inline-flex shrink-0 items-center gap-3 text-white",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 22.2573 19.0478"
        className="h-6 w-auto shrink-0 overflow-visible transition-opacity group-hover:opacity-80"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            {MARK_SHADES.map((stop) => (
              <stop
                key={stop.offset}
                offset={stop.offset}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
        </defs>
        <path d={MARK_PATH} fill={`url(#${gradientId})`} />
      </svg>
      <span className="[font-family:var(--font-montserrat)] text-[21px] font-extrabold uppercase leading-none tracking-normal">
        Monarch
      </span>
    </Link>
  );
}
