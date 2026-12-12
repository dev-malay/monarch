import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareQuote, Quote } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineAlert } from "@/components/ui/inline-alert";
import { submitTestimonialAction, withdrawTestimonialAction } from "@/actions/testimonials";
import { getSession } from "@/lib/auth/session";
import { getPublishedTestimonials, getUserTestimonials } from "@/services/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Testimonials",
  description:
    "Reviewed notes from people using Monarch. No invented quotes or outcome statistics.",
};

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string; error?: string }>;
}) {
  const { submitted, error } = await searchParams;
  const [session, published] = await Promise.all([
    getSession(),
    getPublishedTestimonials(),
  ]);
  const mine = session ? await getUserTestimonials(session.user.id) : [];

  return (
    <>
      <PageHeader
        eyebrow="Testimonials"
        title="Notes from people using the guide."
        description="Only reviewed, attributed notes appear here. We do not publish invented quotes, composite students, or outcome statistics. If you have used Monarch, you can send a note for review."
      />
      <div className="shell-wide py-10 md:py-14">
        {submitted ? (
          <div className="mb-8 max-w-3xl">
            <InlineAlert
              tone="success"
              message={
                submitted === "withdrawn"
                  ? "Your note was withdrawn."
                  : "Thank you. Your note is queued for review before it appears publicly."
              }
            />
          </div>
        ) : null}
        {error ? (
          <div className="mb-8 max-w-3xl">
            <InlineAlert message={error} />
          </div>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            {published.length === 0 ? (
              <EmptyState
                icon={<Quote size={22} />}
                title="No published testimonials yet"
                description="Monarch does not seed fabricated quotes. Reviewed notes will appear here after someone sends one and it is approved."
              />
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {published.map((testimonial) => (
                  <figure
                    key={testimonial.id}
                    className="rounded-[10px] border border-line bg-card p-5"
                  >
                    <Quote size={16} className="text-[#555]" />
                    <blockquote className="mt-3 text-[13.5px] leading-relaxed text-[#c8c8c8]">
                      {testimonial.body}
                    </blockquote>
                    <figcaption className="mt-4 border-t border-line pt-3 text-[11.5px] text-[#777]">
                      {testimonial.displayName}
                      {testimonial.sourceUrl ? (
                        <>
                          {" · "}
                          <a
                            href={testimonial.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-[#444] underline-offset-4 hover:text-white"
                          >
                            source
                          </a>
                        </>
                      ) : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {session && mine.length > 0 ? (
              <section className="mt-10 border-t border-line pt-6">
                <h2 className="mb-3 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
                  Your submissions
                </h2>
                <div className="divide-y divide-line border-y border-line">
                  {mine.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="text-[12.5px] leading-relaxed text-muted">
                          {item.body}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#666]">
                          Sent {formatDate(item.createdAt)} ·{" "}
                          {item.published ? "Published" : "Awaiting review"}
                        </p>
                      </div>
                      <form action={withdrawTestimonialAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className="btn btn-danger btn-sm">
                          Withdraw
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside>
            <div className="sticky top-[84px]">
              {session ? (
                <form action={submitTestimonialAction} className="rounded-[10px] border border-line bg-card p-4">
                  <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#8a8a8a]">
                    <MessageSquareQuote size={14} /> Send a note
                  </div>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-[#777]">
                    Notes are moderated before publication. Specific, honest
                    feedback is more useful than praise.
                  </p>
                  <div className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="displayName" className="label">
                        Display name
                      </label>
                      <input
                        id="displayName"
                        name="displayName"
                        className="input"
                        defaultValue={session.user.name ?? ""}
                        required
                        maxLength={80}
                      />
                    </div>
                    <div>
                      <label htmlFor="body" className="label">
                        Your note
                      </label>
                      <textarea
                        id="body"
                        name="body"
                        className="input"
                        required
                        minLength={20}
                        maxLength={600}
                        placeholder="What did you use Monarch for? What worked?"
                      />
                    </div>
                    <div>
                      <label htmlFor="sourceUrl" className="label">
                        Source link (optional)
                      </label>
                      <input
                        id="sourceUrl"
                        name="sourceUrl"
                        type="url"
                        className="input"
                        placeholder="https://"
                      />
                    </div>
                    <button type="submit" className="btn btn-primary w-full">
                      Submit for review
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-[10px] border border-line bg-card p-5">
                  <p className="eyebrow">Have you used Monarch?</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    Sign in to send a note for review. We publish attributed
                    notes only, and you can withdraw yours at any time.
                  </p>
                  <Link
                    href="/sign-in?next=/testimonials"
                    className="btn btn-primary btn-sm mt-4"
                  >
                    Sign in to contribute
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
