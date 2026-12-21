"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Wordmark } from "@/components/ui/wordmark";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="shell-wide flex h-[60px] items-center">
          <Wordmark idPrefix="error" />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-md text-center">
          <p className="mono text-xs uppercase tracking-[0.12em] text-muted">Error</p>
          <h1 className="h1 mt-4">Something went wrong.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The page could not load. This is usually temporary. Try again, or go
            back to a stable page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={reset} className="btn btn-primary">
              <RotateCcw size={14} /> Try again
            </button>
            <Link href="/" className="btn">
              Home
            </Link>
            <Link href="/library" className="btn">
              Library
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
