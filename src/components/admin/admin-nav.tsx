"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  HelpCircle,
  LayoutDashboard,
  Library,
  MessageSquareQuote,
  Microscope,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/resources", label: "Resources", icon: Library },
  { href: "/admin/atlas", label: "Atlas", icon: Microscope },
  { href: "/admin/articles", label: "Field notes", icon: PenLine },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin sections" className="space-y-0.5">
      <p className="mb-2 flex items-center gap-2 px-2.5 text-xs uppercase tracking-[0.12em] text-muted">
        <ShieldCheck size={12} /> Admin
      </p>
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
              active
                ? "bg-card-hover text-white"
                : "text-muted hover:bg-card-hover hover:text-accent",
            )}
          >
            <Icon size={14} className={active ? "text-accent" : "text-muted"} />
            {item.label}
          </Link>
        );
      })}
      <div className="!mt-4 border-t border-line pt-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted transition-colors hover:bg-card-hover hover:text-accent"
        >
          <FileText size={14} className="text-muted" />
          View site
        </Link>
      </div>
    </nav>
  );
}
