import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TopicBookmarkGrid } from "@/components/bookmarks/topic-bookmark-grid";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { listTopicBookmarks } from "@/services/bookmarks";

export const metadata: Metadata = {
  title: "Saved topics",
  description: "Roadmap topics you have saved in Monarch.",
};

export default async function BookmarkTopicsPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/bookmarks/topics");

  const topics = await listTopicBookmarks(session.user.id);

  return (
    <>
      <PageHeader
        eyebrow="Your library"
        title="Saved topics."
        description="Roadmap topics you flagged to revisit. Open a topic to pick up where you left off."
        actions={
          <Link href="/bookmarks" className="btn">
            <ArrowLeft size={14} /> All bookmarks
          </Link>
        }
      />

      <div className="shell-wide py-10 md:py-12">
        <SectionHeading
          title={`Topics (${topics.length})`}
          description="Topics you flagged to revisit inside a roadmap."
          href="/roadmaps"
          hrefLabel="All roadmaps"
        />
        <TopicBookmarkGrid topics={topics} />
      </div>
    </>
  );
}
