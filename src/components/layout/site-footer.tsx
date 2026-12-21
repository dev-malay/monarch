import Link from "next/link";
import { footerGroups } from "@/config/site";
import { Wordmark } from "@/components/ui/wordmark";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="shell-wide grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
        <div>
          <Wordmark idPrefix="footer" />
          <p className="mt-4 max-w-[240px] text-sm leading-relaxed text-muted">
            A curated field guide to building with models. Roadmaps, primary
            sources, repositories, and notes for AI engineers.
          </p>
        </div>
        {footerGroups.map((group) => (
          <div key={group.title}>
            <p className="eyebrow mb-4">{group.title}</p>
            <ul className="space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="shell-wide flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Monarch. Curated, not scraped.</p>
          <div className="flex items-center gap-5">
            <Link href="/support" className="transition-colors hover:text-accent">
              Support
            </Link>
            <Link href="/faq" className="transition-colors hover:text-accent">
              FAQ
            </Link>
            <Link href="/stats" className="transition-colors hover:text-accent">
              Statistics
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
