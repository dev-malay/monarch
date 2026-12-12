import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, HelpCircle, Mail } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { supportLinks } from "@/lib/env";
import { getPublishedFaqs } from "@/services/content";

export const metadata: Metadata = {
  title: "FAQ & support",
  description:
    "How Monarch works, what accounts unlock, how resources are chosen, and where to get help.",
};

export default async function FaqPage() {
  const [faqs, links] = await Promise.all([
    getPublishedFaqs(),
    Promise.resolve(supportLinks()),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="FAQ & support"
        title="Straight answers about Monarch."
        description="What this platform is, what it is not, and how to get help. If your question is missing, the support channels below are the right place to ask."
      />
      <div className="shell-wide py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {faqs.length === 0 ? (
              <EmptyState
                icon={<HelpCircle size={22} />}
                title="No FAQs published yet"
                description="The FAQ is being prepared. Support channels are listed alongside this page."
              />
            ) : (
              <div className="divide-y divide-line border-y border-line">
                {faqs.map((faq, index) => (
                  <details key={faq.id} className="group py-4" open={index === 0}>
                    <summary className="flex cursor-pointer items-start justify-between gap-4">
                      <h2 className="text-[15px] font-medium leading-snug">{faq.question}</h2>
                      <span className="mt-0.5 shrink-0 text-[#666] transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            )}
          </div>

          <aside>
            <div className="sticky top-[84px] space-y-4">
              <div className="rounded-[10px] border border-line bg-card p-4">
                <p className="eyebrow">Support</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                  Monarch is an independent project. Support is handled through
                  the channels configured for this deployment.
                </p>
                <div className="mt-4 space-y-2">
                  {links.githubSponsors ? (
                    <a
                      href={links.githubSponsors}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm w-full justify-between"
                    >
                      GitHub Sponsors <ArrowUpRight size={12} />
                    </a>
                  ) : null}
                  {links.buyMeACoffee ? (
                    <a
                      href={links.buyMeACoffee}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm w-full justify-between"
                    >
                      Buy Me a Coffee <ArrowUpRight size={12} />
                    </a>
                  ) : null}
                  {links.email ? (
                    <a
                      href={`mailto:${links.email}`}
                      className="btn btn-sm w-full justify-between"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={12} /> Email support
                      </span>
                      <ArrowUpRight size={12} />
                    </a>
                  ) : null}
                  {!links.githubSponsors && !links.buyMeACoffee && !links.email ? (
                    <p className="rounded-md border border-dashed border-[#2d2d2d] px-3 py-3 text-[11.5px] leading-relaxed text-[#777]">
                      No support channels are configured for this deployment yet.
                      The FAQ remains the best place to start.
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="rounded-[10px] border border-line p-4">
                <p className="eyebrow">Contribute</p>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  Found a broken link or a resource that no longer belongs? Use
                  the support channel above with the URL and a short note.
                </p>
                <Link href="/library" className="btn btn-sm mt-3">
                  Back to the library
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
