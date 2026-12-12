import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Coffee, Code2, Heart, Mail } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { supportLinks } from "@/lib/env";

export const metadata: Metadata = {
  title: "Support Monarch",
  description:
    "How to support Monarch, suggest corrections, and help keep the resource index useful.",
};

export default function SupportPage() {
  const links = supportLinks();
  const hasChannels = Boolean(links.githubSponsors || links.buyMeACoffee || links.email);

  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="Keep the index useful."
        description="Monarch is free and independent. The most valuable support is a precise correction: a dead link, an outdated tool, a better primary source. Financial support is optional and never changes what gets listed."
      />
      <div className="shell-wide py-10 md:py-14">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-[10px] border border-line bg-card p-5">
            <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#8a8a8a]">
              <Heart size={14} /> Contribute a correction
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Send the page URL, the problem, and a replacement source if you
              have one. Corrections about broken links and outdated tools are
              reviewed first. Suggestions should point to primary sources, not
              SEO summaries.
            </p>
            <div className="mt-4 space-y-2">
              {links.email ? (
                <a
                  href={`mailto:${links.email}?subject=Monarch%20correction`}
                  className="btn btn-sm"
                >
                  <Mail size={13} /> Email a correction
                </a>
              ) : (
                <p className="rounded-md border border-dashed border-[#2d2d2d] px-3 py-2.5 text-[11.5px] text-[#777]">
                  Email support is not configured for this deployment. If you
                  run Monarch, set <span className="mono">SUPPORT_EMAIL</span>.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-[10px] border border-line bg-card p-5">
            <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#8a8a8a]">
              <Coffee size={14} /> Financial support
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Donations cover hosting, domain, and the time spent verifying
              resources. There are no paywalled roadmaps, sponsored rankings, or
              paid placements in the library.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {links.githubSponsors ? (
                <a
                  href={links.githubSponsors}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <Code2 size={13} /> GitHub Sponsors
                </a>
              ) : null}
              {links.buyMeACoffee ? (
                <a
                  href={links.buyMeACoffee}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <Coffee size={13} /> Buy Me a Coffee
                </a>
              ) : null}
            </div>
            {!hasChannels ? (
              <p className="mt-4 rounded-md border border-dashed border-[#2d2d2d] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#777]">
                Support links are not configured for this deployment. Set{" "}
                <span className="mono">SUPPORT_EMAIL</span>,{" "}
                <span className="mono">GITHUB_SPONSORS_URL</span>, or{" "}
                <span className="mono">BUY_ME_A_COFFEE_URL</span> to enable them.
              </p>
            ) : null}
          </section>
        </div>

        <section className="mt-8 border-t border-line pt-8">
          <p className="eyebrow mb-3">No strings</p>
          <p className="max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Sponsors are not part of the resource ranking, and testimonials are
            displayed only after review. There are no invented student quotes,
            usage counts, or outcome statistics anywhere on this site.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/faq" className="btn btn-sm">
              Read the FAQ <ArrowRight size={12} />
            </Link>
            <Link href="/testimonials" className="btn btn-sm">
              Read testimonials
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
