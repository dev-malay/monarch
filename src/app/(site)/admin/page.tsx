import type { Metadata } from "next";
import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  Handshake,
  HelpCircle,
  Library,
  MessageSquareQuote,
  Microscope,
  PenLine,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/admin-header";
import { getDb } from "@/db";
import {
  articles,
  atlas,
  faqs,
  resources,
  sponsors,
  testimonials,
} from "@/db/schema";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const db = getDb();
  const [
    resourceRows,
    articleRows,
    faqRows,
    testimonialRows,
    pendingRows,
    sponsorRows,
    featuredRows,
    atlasRows,
    publishedAtlasRows,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(resources),
    db.select({ count: sql<number>`count(*)::int` }).from(articles),
    db.select({ count: sql<number>`count(*)::int` }).from(faqs),
    db.select({ count: sql<number>`count(*)::int` }).from(testimonials),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(testimonials)
      .where(sql`${testimonials.published} = false`),
    db.select({ count: sql<number>`count(*)::int` }).from(sponsors),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(resources)
      .where(sql`${resources.featured} = true`),
    db.select({ count: sql<number>`count(*)::int` }).from(atlas),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(atlas)
      .where(eq(atlas.published, true)),
  ]);

  const cards = [
    {
      href: "/admin/resources",
      label: "Resources",
      value: resourceRows[0]?.count ?? 0,
      note: `${featuredRows[0]?.count ?? 0} featured`,
      icon: Library,
    },
    {
      href: "/admin/atlas",
      label: "Atlas",
      value: atlasRows[0]?.count ?? 0,
      note: `${publishedAtlasRows[0]?.count ?? 0} published`,
      icon: Microscope,
    },
    {
      href: "/admin/articles",
      label: "Field notes",
      value: articleRows[0]?.count ?? 0,
      note: "Editorial, comparisons, guides",
      icon: PenLine,
    },
    {
      href: "/admin/faqs",
      label: "FAQs",
      value: faqRows[0]?.count ?? 0,
      note: "Published and drafts",
      icon: HelpCircle,
    },
    {
      href: "/admin/testimonials",
      label: "Testimonials",
      value: testimonialRows[0]?.count ?? 0,
      note: `${pendingRows[0]?.count ?? 0} awaiting review`,
      icon: MessageSquareQuote,
    },
    {
      href: "/admin/testimonials",
      label: "Sponsors",
      value: sponsorRows[0]?.count ?? 0,
      note: "Shown across the site",
      icon: Handshake,
    },
  ];

  return (
    <div>
      <AdminHeader
        title="Overview"
        description="Editorial and library controls. Everything here writes to the same database the public site reads from."
        actions={
          <Link href="/" className="btn btn-sm">
            Open site <ArrowRight size={13} />
          </Link>
        }
      />

      <div className="grid gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group bg-card p-5 transition-colors hover:bg-card-hover"
            >
              <div className="flex items-start justify-between">
                <span className="eyebrow">{card.label}</span>
                <Icon size={15} className="text-muted group-hover:text-accent" />
              </div>
              <p className="mt-5 text-3xl font-medium leading-none tracking-tight">
                {card.value}
              </p>
              <p className="mt-2 text-xs text-muted">{card.note}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="h3">Editorial rules</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            <li>· Only publish resources whose URL you have opened and verified.</li>
            <li>· Write descriptions that explain why the source matters, not what it is.</li>
            <li>· Keep GitHub metadata fetched; do not hand-enter stars.</li>
            <li>· Testimonials stay unpublished until a person with a source is verified.</li>
            <li>· Never invent statistics, sponsors, or student outcomes.</li>
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="h3">Publishing checklist</h2>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            <li>1. Create or edit the item and save it as a draft.</li>
            <li>2. Check the public page and outbound URL.</li>
            <li>3. Publish it, then confirm search and filters include it.</li>
            <li>4. For resources, open the page and confirm the bookmark flow.</li>
            <li>5. For articles, check headings, reading time, and related links.</li>
          </ol>
          <Link
            href="/admin/testimonials"
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-white hover:text-muted"
          >
            Review pending testimonials <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
