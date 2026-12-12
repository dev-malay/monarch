import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Monarch home"
      className={cn("group inline-flex items-center gap-2", className)}
    >
      <span
        aria-hidden
        className="relative grid h-[18px] w-[18px] place-items-center border border-[#3a3a3a] transition-colors group-hover:border-white"
      >
        <span className="h-[5px] w-[5px] bg-white" />
        <span className="absolute inset-x-[3px] top-[3px] h-px bg-[#555]" />
      </span>
      <span className="text-[15px] font-medium tracking-[-0.02em]">Monarch</span>
    </Link>
  );
}
