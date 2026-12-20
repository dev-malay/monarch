import Link from "next/link";
import { cn } from "@/lib/utils";

// Monarch ribbon crown: two 45-degree ribbons with vertical-cut ends plus a
// downward-pointing rounded wedge, built on the same geometric grammar as the
// reference system. ViewBox 0 0 186.5 118.02.
const LEFT_PATH =
  "M 7.78 1.36 L 79.85 73.43 C 84.08 77.66 86.5 83.5 86.5 89.48 L 86.5 113.43 C 86.5 117.53 81.62 119.55 78.72 116.66 L 6.65 44.58 C 2.42 40.35 0 34.51 0 28.53 L 0 4.58 C 0 0.49 4.88 -1.54 7.78 1.36 Z";
const RIGHT_PATH =
  "M 178.72 1.36 L 106.65 73.43 C 102.42 77.66 100 83.5 100 89.48 L 100 113.43 C 100 117.53 104.88 119.55 107.78 116.66 L 179.85 44.58 C 184.08 40.35 186.5 34.51 186.5 28.53 L 186.5 4.58 C 186.5 0.49 181.62 -1.54 178.72 1.36 Z";
const GEM_PATH =
  "M 119.63 7.58 L 96.36 30.84 C 94.66 32.54 91.84 32.54 90.14 30.84 L 66.87 7.58 C 64.1 4.8 66.04 0.08 69.99 0.08 L 116.51 0.08 C 120.46 0.08 122.4 4.8 119.63 7.58 Z";

export function Wordmark({ className }: { className?: string }) {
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
        viewBox="0 0 186.5 118.02"
        className="h-6 w-auto shrink-0 overflow-visible fill-current transition-opacity group-hover:opacity-80"
      >
        <path d={LEFT_PATH} />
        <path d={RIGHT_PATH} />
        <path d={GEM_PATH} />
      </svg>
      <span className="[font-family:var(--font-montserrat)] text-[21px] font-extrabold uppercase leading-none tracking-normal">
        Monarch
      </span>
    </Link>
  );
}
