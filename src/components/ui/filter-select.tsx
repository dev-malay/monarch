"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function FilterSelect({
  name,
  value,
  options,
  ariaLabel,
  className,
}: {
  name: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  ariaLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <select
      aria-label={ariaLabel}
      className={`input h-8 w-auto min-w-[112px] cursor-pointer text-[12px] ${className ?? ""}`}
      value={value}
      onChange={(event) => {
        const params = new URLSearchParams(searchParams.toString());
        const next = event.target.value;
        if (!next || next === "all") params.delete(name);
        else params.set(name, next);
        params.delete("page");
        const query = params.toString();
        router.push(query ? `${pathname}?${query}` : pathname);
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
