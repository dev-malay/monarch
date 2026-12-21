import Link from "next/link";
import { ArrowRight, BookMarked, Route } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMinutes } from "@/lib/format";
import type { TopicBookmark } from "@/services/bookmarks";

export function TopicBookmarkGrid({ topics }: { topics: TopicBookmark[] }) {
  if (topics.length === 0) {
    return (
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
    );
  }

  return (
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
  );
}
