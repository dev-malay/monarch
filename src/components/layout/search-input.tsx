"use client";

import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function SearchInput({
  className,
  placeholder = "Search",
  autoFocus = false,
  large = false,
}: {
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  large?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [lastPathname, setLastPathname] = useState(pathname);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setValue("");
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
      }}
    >
      <label className={`group flex items-center gap-2 rounded-lg border border-line bg-black px-2.5 transition-colors focus-within:border-accent ${large ? "h-11 px-3" : "h-9"}`}>
        <Search size={large ? 16 : 14} className="shrink-0 text-muted transition-colors group-focus-within:text-accent" aria-hidden />
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label="Search Monarch"
          autoFocus={autoFocus}
          className={`w-full bg-transparent text-white outline-none placeholder:text-muted ${large ? "text-sm" : "text-sm"}`}
        />
        <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 font-sans text-xs text-muted transition-colors group-focus-within:border-accent-deep group-focus-within:text-accent-soft md:inline">
          /
        </kbd>
      </label>
    </form>
  );
}
