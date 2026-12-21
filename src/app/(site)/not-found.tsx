import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Search } from "lucide-react";
import { SearchInput } from "@/components/layout/search-input";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function SiteNotFound() {
  return (
    <div className="shell-wide flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="mono text-xs uppercase tracking-[0.12em] text-muted">404</p>
      <h1 className="h1 mt-4 max-w-xl">
        This page does not exist.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The link may be stale, or the item was unpublished. Search the index, or
        start from a roadmap.
      </p>
      <div className="mt-6 w-full max-w-sm">
        <SearchInput large placeholder="Search roadmaps, topics, resources" />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link href="/roadmaps" className="btn btn-primary">
          <Compass size={14} /> Browse roadmaps
        </Link>
        <Link href="/library" className="btn">
          <Search size={14} /> Open the library
        </Link>
      </div>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent"
      >
        Back to Monarch <ArrowRight size={12} />
      </Link>
    </div>
  );
}
