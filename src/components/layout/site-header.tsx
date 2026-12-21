"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { primaryNav, secondaryNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { SearchInput } from "./search-input";
import { UserMenu, type HeaderUser } from "./user-menu";
import { Wordmark } from "@/components/ui/wordmark";

export function SiteHeader({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-black/85 backdrop-blur-xl">
      <div className="shell-wide flex h-[60px] items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <Wordmark idPrefix="header" />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {primaryNav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-sm transition-colors",
                    active ? "text-white" : "text-muted hover:text-accent",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <SearchInput className="hidden w-[205px] md:block" />
          <Link
            href="/search"
            aria-label="Search"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-accent-deep hover:text-accent md:hidden"
          >
            <Search size={15} />
          </Link>
          {user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link href="/sign-in" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link href="/sign-up" className="btn btn-primary btn-sm">
                Join Monarch
              </Link>
            </div>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-accent-deep hover:text-accent lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-x-0 top-[60px] z-50 h-[calc(100dvh-60px)] overflow-y-auto border-t border-line bg-black lg:hidden">
          <div className="shell-wide py-6">
            <SearchInput className="mb-6" />
            <p className="eyebrow mb-3">Learn</p>
            <div className="flex flex-col">
              {primaryNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-b border-line py-3 text-lg text-white transition-colors hover:text-accent"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="eyebrow mb-3 mt-7">More</p>
            <div className="flex flex-col">
              {secondaryNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="border-b border-line py-3 text-base text-muted transition-colors hover:text-accent"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            {!user ? (
              <div className="mt-7 flex flex-col gap-2">
                <Link href="/sign-in" className="btn btn-lg w-full">
                  Sign in
                </Link>
                <Link href="/sign-up" className="btn btn-primary btn-lg w-full">
                  Join Monarch
                </Link>
              </div>
            ) : (
              <div className="mt-7 grid grid-cols-2 gap-2">
                <Link href="/dashboard" className="btn">
                  Dashboard
                </Link>
                <Link href="/bookmarks" className="btn">
                  Bookmarks
                </Link>
                <Link href="/collections" className="btn">
                  Collections
                </Link>
                <Link href="/settings" className="btn">
                  Settings
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
