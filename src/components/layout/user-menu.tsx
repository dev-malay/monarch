"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  ChevronDown,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export type HeaderUser = {
  name: string;
  email: string;
  username?: string | null;
  isAdmin: boolean;
};

export function UserMenu({ user }: { user: HeaderUser }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function signOut() {
    setOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-8 items-center gap-1.5 rounded-full border border-line pl-0.5 pr-2 transition-colors hover:border-[#4a4a4a]"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#1c1c1c] text-[10px] font-medium text-white">
          {initials(user.name || user.email)}
        </span>
        <ChevronDown
          size={12}
          className={cn("text-muted transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] w-56 overflow-hidden rounded-lg border border-line bg-[#080808] p-1 shadow-2xl shadow-black"
        >
          <div className="border-b border-line px-3 py-2.5">
            <p className="truncate text-[13px] font-medium">{user.name}</p>
            <p className="truncate text-[11px] text-muted">{user.email}</p>
          </div>
          <MenuLink href="/dashboard" icon={<LayoutDashboard size={14} />} onClick={() => setOpen(false)}>
            Dashboard
          </MenuLink>
          <MenuLink href="/bookmarks" icon={<Bookmark size={14} />} onClick={() => setOpen(false)}>
            Bookmarks
          </MenuLink>
          <MenuLink href="/collections" icon={<FolderOpen size={14} />} onClick={() => setOpen(false)}>
            Collections
          </MenuLink>
          {user.username ? (
            <MenuLink href={`/u/${user.username}`} icon={<UserRound size={14} />} onClick={() => setOpen(false)}>
              Public profile
            </MenuLink>
          ) : null}
          <MenuLink href="/settings" icon={<Settings size={14} />} onClick={() => setOpen(false)}>
            Settings
          </MenuLink>
          {user.isAdmin ? (
            <MenuLink href="/admin" icon={<Shield size={14} />} onClick={() => setOpen(false)}>
              Admin
            </MenuLink>
          ) : null}
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[13px] text-muted transition-colors hover:bg-card-hover hover:text-white"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-card-hover hover:text-white"
    >
      {icon}
      {children}
    </Link>
  );
}
