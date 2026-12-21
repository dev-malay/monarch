import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="shell-wide flex h-[60px] items-center">
          <Wordmark idPrefix="not-found" />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-md text-center">
          <p className="mono text-xs uppercase tracking-[0.12em] text-muted">404</p>
          <h1 className="h1 mt-4">This page does not exist.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Check the address or head back to the field guide.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/" className="btn btn-primary">
              Home
            </Link>
            <Link href="/roadmaps" className="btn">
              Roadmaps
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
