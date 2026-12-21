import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, asc } from "drizzle-orm";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  MessageSquareQuote,
  Plus,
} from "lucide-react";
import {
  deleteSponsorAction,
  moderateTestimonialAction,
  saveSponsorAction,
} from "@/actions/admin";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { DeleteButton } from "@/components/admin/delete-button";
import { SponsorFields } from "@/components/admin/sponsor-fields";
import { getDb } from "@/db";
import { sponsors, testimonials, user } from "@/db/schema";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Testimonials & sponsors · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const db = getDb();
  const [testimonialRows, sponsorRows] = await Promise.all([
    db
      .select({
        id: testimonials.id,
        displayName: testimonials.displayName,
        body: testimonials.body,
        sourceUrl: testimonials.sourceUrl,
        published: testimonials.published,
        createdAt: testimonials.createdAt,
        username: user.username,
      })
      .from(testimonials)
      .leftJoin(user, eq(testimonials.userId, user.id))
      .orderBy(desc(testimonials.createdAt)),
    db.select().from(sponsors).orderBy(asc(sponsors.sortOrder)),
  ]);

  const pending = testimonialRows.filter((item) => !item.published);
  const published = testimonialRows.filter((item) => item.published);

  return (
    <div>
      <AdminHeader
        title="Testimonials & sponsors"
        description="Moderation queue for member notes, plus the sponsor list. Nothing appears publicly until it is approved."
      />
      <AdminNotice notice={first(params.notice)} error={first(params.error)} />

      <section>
        <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
          <h2 className="h2">Awaiting review ({pending.length})</h2>
          <Link href="/testimonials" className="text-xs text-muted hover:text-accent">
            Public page
          </Link>
        </div>
        {pending.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            No notes are waiting. Submissions from signed-in members appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((item) => (
              <article key={item.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.displayName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.username ? `@${item.username} · ` : ""}
                      submitted {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <span className="rounded border border-[#262629] px-1.5 py-0.5 text-xs text-[#a3a3ab]">
                    Pending
                  </span>
                </div>
                <blockquote className="mt-3 border-l-2 border-line pl-3 text-sm leading-relaxed text-muted">
                  {item.body}
                </blockquote>
                {item.sourceUrl ? (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-muted hover:text-accent"
                  >
                    Verify source <ArrowUpRight size={11} />
                  </a>
                ) : null}
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                  <form action={moderateTestimonialAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="action" value="approve" />
                    <button type="submit" className="btn btn-primary btn-sm">
                      <BadgeCheck size={13} /> Approve
                    </button>
                  </form>
                  <form action={moderateTestimonialAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="action" value="delete" />
                    <DeleteButton label="Delete" confirmLabel="Confirm delete" />
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
          <h2 className="h2">Published ({published.length})</h2>
        </div>
        {published.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            Nothing published yet. Approve a note above when it is verifiable.
          </p>
        ) : (
          <div className="space-y-3">
            {published.map((item) => (
              <article key={item.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.displayName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.username ? `@${item.username} · ` : ""}
                      published {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={moderateTestimonialAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="action" value="unpublish" />
                      <button type="submit" className="btn btn-sm">
                        Unpublish
                      </button>
                    </form>
                    <form action={moderateTestimonialAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="action" value="delete" />
                      <DeleteButton label="Delete" confirmLabel="Confirm delete" />
                    </form>
                  </div>
                </div>
                <blockquote className="mt-3 border-l-2 border-line pl-3 text-sm leading-relaxed text-muted">
                  {item.body}
                </blockquote>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
          <h2 className="h2">Sponsors ({sponsorRows.length})</h2>
          <span className="text-xs text-muted">Only add real, current sponsors</span>
        </div>

        <details className="card mb-4 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <Plus size={14} /> Add sponsor
            </span>
            <ChevronDown size={15} className="text-muted" />
          </summary>
          <form action={saveSponsorAction} className="mt-4 space-y-3 border-t border-line pt-4">
            <SponsorFields />
            <button type="submit" className="btn btn-primary btn-sm">
              Create sponsor
            </button>
          </form>
        </details>

        <div className="space-y-3">
          {sponsorRows.map((sponsor) => (
            <details key={sponsor.id} className="card p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <MessageSquareQuote size={14} className="shrink-0 text-muted" />
                  <span>
                    <span className="block text-sm font-medium">{sponsor.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {sponsor.url} · {sponsor.published ? "Published" : "Draft"}
                    </span>
                  </span>
                </span>
                <ChevronDown size={15} className="shrink-0 text-muted" />
              </summary>
              <form
                action={saveSponsorAction}
                className="mt-4 space-y-3 border-t border-line pt-4"
              >
                <input type="hidden" name="id" value={sponsor.id} />
                <SponsorFields sponsor={sponsor} />
                <button type="submit" className="btn btn-primary btn-sm">
                  Save sponsor
                </button>
              </form>
              <form
                action={deleteSponsorAction}
                className="mt-3 flex justify-end border-t border-line pt-3"
              >
                <input type="hidden" name="id" value={sponsor.id} />
                <DeleteButton label="Delete sponsor" />
              </form>
            </details>
          ))}
          {sponsorRows.length === 0 ? (
            <p className="rounded-[10px] border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No sponsors. The public site stays honest by showing an empty
              support section until a real sponsor exists.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
