import Link from "next/link";
import { cn } from "@/lib/utils";

// Monarch mark, traced from the supplied logo asset. The path and viewBox are
// used verbatim so the geometry stays exact at every size.
const MARK_PATH =
  "M22.2573 0H0C7.09701 0 12.8499 5.73265 12.8499 12.8018C12.8499 15.0703 12.2575 17.2005 11.218 19.0478L22.2573 0Z";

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
        viewBox="0 0 22.2573 19.0478"
        className="h-6 w-auto shrink-0 overflow-visible fill-current transition-opacity group-hover:opacity-80"
      >
        <path d={MARK_PATH} />
      </svg>
      <span className="[font-family:var(--font-montserrat)] text-[21px] font-extrabold uppercase leading-none tracking-normal">
        Monarch
      </span>
    </Link>
  );
}
