import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { BookmarkButton } from "@/components/actions/bookmark-button";
import { ResourceCover } from "@/components/resources/resource-cover";
import type { ResourceCardData } from "@/services/roadmaps";
import {
  compactNumber,
  difficultyLabel,
  typeLabel,
} from "@/lib/format";

export function ResourceCard({
  resource,
  priority = false,
  showBookmark = true,
}: {
  resource: ResourceCardData;
  priority?: boolean;
  showBookmark?: boolean;
}) {
  const href =
    resource.type === "github" && resource.githubOwner
      ? `/github/${resource.slug}`
      : `/library/${resource.slug}`;

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden">
      <div className="relative">
        <Link href={href} aria-label={resource.title} className="block">
          <ResourceCover
            type={resource.type}
            title={resource.title}
            source={resource.source}
            url={resource.url}
            slug={resource.slug}
            categoryName={resource.categoryName}
            githubOwner={resource.githubOwner}
            githubRepo={resource.githubRepo}
            githubStars={resource.githubStars}
            githubLanguage={resource.githubLanguage}
            priority={priority}
          />
        </Link>
        {showBookmark ? (
          <BookmarkButton
            resourceId={resource.id}
            initialBookmarked={resource.bookmarked}
            compact
            className="absolute right-2 top-2"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.1em] text-[#6f6f6f]">
          <span className="truncate">{resource.source ?? typeLabel(resource.type)}</span>
          <span className="shrink-0">{difficultyLabel(resource.difficulty)}</span>
        </div>
        <Link href={href} className="block">
          <h3 className="line-clamp-2 text-[15.5px] font-medium leading-snug tracking-[-0.01em] text-white transition-colors group-hover:text-[#e7e7e7]">
            {resource.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
          {resource.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-[#6d6d6d]">
          <div className="flex items-center gap-2.5">
            {resource.githubStars != null ? (
              <span className="mono">★ {compactNumber(resource.githubStars)}</span>
            ) : null}
            {resource.duration ? (
              <span className="inline-flex items-center gap-1">
                <Clock3 size={11} /> {resource.duration}
              </span>
            ) : null}
            <span className="truncate">{typeLabel(resource.type)}</span>
          </div>
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${resource.title} at its source`}
            title="Open at source"
            className="grid h-6 w-6 shrink-0 place-items-center rounded text-[#666] transition-colors hover:bg-[#1a1a1a] hover:text-white"
          >
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}
