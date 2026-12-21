import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/ui/wordmark";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line">
        <div className="shell-wide flex h-[60px] items-center justify-between">
          <Wordmark idPrefix="auth" />
          <Link href="/" className="text-xs text-muted transition-colors hover:text-accent">
            Back to Monarch
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-14">
        <div className="w-full max-w-[390px]">{children}</div>
      </main>
      <footer className="border-t border-line py-5 text-center text-xs text-muted">
        Monarch is a free, curated learning platform. Accounts are only required
        to save progress.
      </footer>
    </div>
  );
}
