import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bookmark, Library } from "lucide-react";
import { TopicBookmarkGrid } from "@/components/bookmarks/topic-bookmark-grid";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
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

        <div className="mt-14">
          <SectionHeading
            title={`Topics (${topics.length})`}
            description="Topics you flagged to revisit inside a roadmap."
            href="/roadmaps"
            hrefLabel="All roadmaps"
          />
          <TopicBookmarkGrid topics={topics} />
        </div>
      </div>
    </>
  );
}
