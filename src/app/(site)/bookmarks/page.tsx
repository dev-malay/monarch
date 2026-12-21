import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookMarked, Bookmark, Library, Route } from "lucide-react";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { formatMinutes } from "@/lib/format";
import { listBookmarks, listTopicBookmarks } from "@/services/bookmarks";

export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Resources and topics you have saved in Monarch.",
};

export default async function BookmarksPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/bookmarks");

  const [resources, topics] = await Promise.all([
    listBookmarks(session.user.id),
    listTopicBookmarks(session.user.id),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Your library"
        title="Saved for later."
        description="Resources and roadmap topics you have bookmarked. Saved items stay attached to your account, not this browser."
        actions={
          <Link href="/library" className="btn">
            <Library size={14} /> Browse library
          </Link>
        }
      />

      <div className="shell-wide py-10 md:py-12">
        <SectionHeading
          title={`Resources (${resources.length})`}
          description="Documentation, papers, repositories, courses, and tools."
          href="/library"
          hrefLabel="Find more"
        />
        {resources.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={24} />}
            title="No saved resources"
            description="Use the bookmark button on any resource card or detail page. Everything you save appears here."
            action={
              <Link href="/library" className="btn btn-primary">
                Open the library <ArrowRight size={14} />
              </Link>
            }
          />
        ) : (
          <ResourceGrid resources={resources} />
        )}

        <div id="topics" className="mt-14 scroll-mt-24">
          <SectionHeading
            title={`Topics (${topics.length})`}
            description="Topics you flagged to revisit inside a roadmap."
            href="/roadmaps"
            hrefLabel="All roadmaps"
          />
          {topics.length === 0 ? (
            <EmptyState
              icon={<BookMarked size={24} />}
              title="No saved topics"
              description="Save a topic from its detail page or roadmap module to keep it close while you work through a path."
              action={
                <Link href="/roadmaps" className="btn">
                  Browse roadmaps <ArrowRight size={14} />
                </Link>
              }
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {topics.map((item) => (
                <article key={item.id} className="card group p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="eyebrow">
                        {item.roadmap.title} · {item.moduleTitle}
                      </p>
                      <Link
                        href={`/topics/${item.topic.slug}`}
                        className="mt-2 block text-base font-medium hover:text-muted"
                      >
                        {item.topic.title}
                      </Link>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                        {item.topic.introduction}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted">
                      {formatMinutes(item.topic.estimatedMinutes)}
                    </span>
                  </div>
                  <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3 text-xs">
                    <Link
                      href={`/roadmaps/${item.roadmap.slug}`}
                      className="inline-flex items-center gap-1.5 text-muted hover:text-accent"
                    >
                      <Route size={12} /> Open roadmap
                    </Link>
                    <Link
                      href={`/topics/${item.topic.slug}`}
                      className="inline-flex items-center gap-1.5 text-white hover:text-muted"
                    >
                      Read topic <ArrowRight size={12} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
