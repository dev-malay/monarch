import type { Metadata } from "next";
import Link from "next/link";
import { Search, Video } from "lucide-react";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { listResources } from "@/services/resources";

export const metadata: Metadata = {
  title: "Videos and guides",
  description:
    "Long-form AI engineering videos and written tutorials, curated for depth rather than engagement bait.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const q = first(raw.q)?.slice(0, 120) ?? "";
  const sort = first(raw.sort) ?? "newest";
  const page = Math.max(1, Number(first(raw.page) ?? 1) || 1);
  const session = await getSession();
  const safeSort = ["newest", "title", "featured"].includes(sort)
    ? (sort as "newest" | "title" | "featured")
    : "newest";

  const [videos, guides] = await Promise.all([
    listResources(
      {
        type: "youtube",
        q: q || undefined,
        sort: safeSort,
        page,
        perPage: 24,
      },
      session?.user.id,
    ),
    listResources(
      { type: "tutorial", q: q || undefined, sort: safeSort, perPage: 6 },
      session?.user.id,
    ),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Watch & read"
        title="Videos and guides with substance."
        description="Conference talks, full courses, engineering walkthroughs, and written tutorials. We favour material that shows the work: code, trade-offs, failure modes, and the reasoning behind a design."
      />
      <div className="shell-wide py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form action="/videos" className="flex w-full max-w-md gap-2">
            <label className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search videos and guides"
                className="input pl-8"
                aria-label="Search videos and guides"
              />
            </label>
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          <FilterSelect
            name="sort"
            ariaLabel="Sort videos"
            value={sort}
            options={[
              { value: "newest", label: "Recently added" },
              { value: "featured", label: "Featured first" },
              { value: "title", label: "Title A–Z" },
            ]}
          />
        </div>

        <div className="mb-4 flex items-center justify-between border-b border-line pb-3 text-[12px] text-muted">
          <p>
            {videos.total} {videos.total === 1 ? "video" : "videos"}
            {q ? ` matching “${q}”` : ""}
          </p>
          <p className="hidden text-[11px] text-[#5f5f5f] sm:block">
            Videos open on YouTube
          </p>
        </div>

        {videos.items.length > 0 ? (
          <>
            <ResourceGrid resources={videos.items} priorityCount={4} />
            <Pagination
              basePath="/videos"
              page={videos.page}
              totalPages={videos.totalPages}
              params={{ q: q || undefined, sort: sort !== "newest" ? sort : undefined }}
            />
          </>
        ) : (
          <EmptyState
            icon={<Video size={22} />}
            title="No videos match that search"
            description="Try a broader query or clear the search. Written guides below may still be useful."
            action={
              <Link href="/videos" className="btn">
                Clear search
              </Link>
            }
          />
        )}

        {guides.items.length > 0 ? (
          <section className="mt-14 border-t border-line pt-8">
            <SectionHeading
              title="Written guides"
              description="Hands-on tutorials that walk through an implementation."
              href="/library?type=tutorial"
              hrefLabel="All tutorials"
            />
            <ResourceGrid
              resources={guides.items}
              showBookmark={Boolean(session)}
            />
          </section>
        ) : null}
      </div>
    </>
  );
}
