import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Code2,
  Layers3,
  Microscope,
  Star,
  Video,
} from "lucide-react";
import { BookmarkButton } from "@/components/actions/bookmark-button";
import { CollectionPicker } from "@/components/resources/collection-picker";
import { CopyLinkButton } from "@/components/actions/copy-link-button";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { ResourceCover } from "@/components/resources/resource-cover";
import { getSession } from "@/lib/auth/session";
import {
  compactNumber,
  difficultyLabel,
  formatDate,
  formatMinutes,
  typeLabel,
} from "@/lib/format";
import { youtubeIdFromUrl } from "@/lib/utils";
import { getAtlasSummaryByResourceId } from "@/services/atlas";
import { getCollectionPickerData, isBookmarked } from "@/services/bookmarks";
import { getResourceBySlug } from "@/services/resources";

export async function ResourceDetailView({
  slug,
  section = "library",
  expectType,
}: {
  slug: string;
  section?: "library" | "github";
  expectType?: string;
}) {
  const session = await getSession();
  const data = await getResourceBySlug(slug, session?.user.id);
  if (!data) notFound();
  if (expectType && data.resource.type !== expectType) notFound();

  const [picker, bookmarked] = session
    ? await Promise.all([
        getCollectionPickerData(session.user.id, data.resource.id),
        isBookmarked(session.user.id, data.resource.id),
      ])
    : [[], false];

  const atlas =
    data.resource.type === "github"
      ? await getAtlasSummaryByResourceId(data.resource.id)
      : null;

  const resource = { ...data.resource, bookmarked };
  const youtubeId =
    resource.type === "youtube" ? youtubeIdFromUrl(resource.url) : null;
  const breadcrumb = section === "github" ? "GitHub" : "Library";
  const breadcrumbHref = section === "github" ? "/github" : "/library";

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide flex items-center gap-2 py-3 text-xs text-muted">
          <Link href={breadcrumbHref} className="transition-colors hover:text-accent">
            {breadcrumb}
          </Link>
          <span className="text-line-strong">/</span>
          <span className="truncate text-muted">{resource.title}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide grid gap-8 py-9 md:py-12 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
              <span>{typeLabel(resource.type)}</span>
              <span aria-hidden>·</span>
              <span>{difficultyLabel(resource.difficulty)}</span>
              {resource.categoryName ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{resource.categoryName}</span>
                </>
              ) : null}
            </div>
            <h1 className="h1 mt-4">{resource.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
              {resource.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              {resource.source ? <span>{resource.source}</span> : null}
              {resource.creator ? <span>{resource.creator}</span> : null}
              {resource.githubStars != null ? (
                <span className="inline-flex items-center gap-1">
                  <Star size={11} /> {compactNumber(resource.githubStars)} stars
                </span>
              ) : null}
              {resource.githubLanguage ? <span>{resource.githubLanguage}</span> : null}
              <span>Added {formatDate(resource.publishedAt)}</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
              >
                {resource.type === "github" ? (
                  <Code2 size={15} />
                ) : resource.type === "youtube" ? (
                  <Video size={15} />
                ) : (
                  <ExternalLink size={15} />
                )}
                Open at source <ArrowUpRight size={14} />
              </a>
              <BookmarkButton
                resourceId={resource.id}
                initialBookmarked={bookmarked}
              />
              {session ? (
                <CollectionPicker
                  resourceId={resource.id}
                  collections={picker.map((collection) => ({
                    id: collection.id,
                    title: collection.title,
                    count: collection.count,
                    contains: collection.contains,
                  }))}
                />
              ) : (
                <Link
                  href={`/sign-in?next=${encodeURIComponent(`/library/${resource.slug}`)}`}
                  className="btn"
                >
                  Sign in to save
                </Link>
              )}
              <CopyLinkButton />
            </div>
            {data.tags.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-1.5">
                {data.tags.map((tag) => (
                  <span key={tag.slug} className="chip cursor-default">
                    {tag.name}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="min-w-0">
            <div className="overflow-hidden rounded-[10px] border border-line">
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
                priority
              />
            </div>
            {resource.type === "github" && resource.githubWhyUseful ? (
              <div className="mt-3 rounded-[10px] border border-line bg-card p-4">
                <p className="eyebrow">Why it belongs here</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                  {resource.githubWhyUseful}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        {youtubeId ? (
          <section className="mb-10 overflow-hidden rounded-[10px] border border-line bg-black">
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                title={resource.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </section>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <section>
              <h2 className="eyebrow mb-3">
                About this resource
              </h2>
              <div className="prose-monarch border-t border-line pt-5">
                <p>{resource.description}</p>
                <p>
                  This entry was selected because it contributes something
                  specific to an AI engineering practice: a primary reference, a
                  working implementation, a practical tutorial, or a tool that
                  removes real friction. Links open at the original source, where
                  the authors maintain the material.
                </p>
              </div>
            </section>

            {atlas ? (
              <section className="mt-9 rounded-[10px] border border-[#43549b] bg-card p-5">
                <p className="eyebrow flex items-center gap-2">
                  <Microscope size={13} /> Repo Atlas available
                </p>
                <h2 className="h3 mt-2 text-white">{atlas.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {atlas.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-xs text-muted">
                    {difficultyLabel(atlas.difficulty)} ·{" "}
                    {formatMinutes(atlas.estimatedMinutes)}
                  </span>
                  <Link
                    href={`/atlas/${atlas.slug}`}
                    className="btn btn-primary btn-sm"
                  >
                    Open the Atlas <ArrowRight size={13} />
                  </Link>
                </div>
              </section>
            ) : null}

            {data.relatedTopics.length > 0 ? (
              <section className="mt-9 border-t border-line pt-6">
                <h2 className="eyebrow mb-3 flex items-center gap-2">
                  <Layers3 size={13} /> Used in these topics
                </h2>
                <div className="divide-y divide-line border-y border-line">
                  {data.relatedTopics.map((topic) => (
                    <Link
                      key={topic.slug}
                      href={`/topics/${topic.slug}`}
                      className="group flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm transition-colors group-hover:text-accent">
                          {topic.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {topic.roadmapTitle}
                        </p>
                      </div>
                      <ArrowUpRight size={13} className="shrink-0 text-muted" />
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside>
            <div className="sticky top-[84px] space-y-4">
              <section className="rounded-[10px] border border-line bg-card p-4">
                <p className="eyebrow">Source</p>
                <p className="mt-2 text-sm text-muted-strong">
                  {resource.source ?? "Independent"}
                </p>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 break-all text-xs text-muted underline decoration-accent-mid underline-offset-4 transition-colors hover:text-accent"
                >
                  {resource.url.replace(/^https?:\/\//, "")} <ExternalLink size={10} />
                </a>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-xs">
                  <div>
                    <p className="text-muted">Format</p>
                    <p className="mt-0.5">{typeLabel(resource.type)}</p>
                  </div>
                  <div>
                    <p className="text-muted">Level</p>
                    <p className="mt-0.5">{difficultyLabel(resource.difficulty)}</p>
                  </div>
                  {resource.duration ? (
                    <div>
                      <p className="text-muted">Duration</p>
                      <p className="mt-0.5">{resource.duration}</p>
                    </div>
                  ) : null}
                  <div>
                    <p className="text-muted">Language</p>
                    <p className="mt-0.5 capitalize">{resource.language}</p>
                  </div>
                </div>
              </section>

              {resource.githubTopics.length > 0 ? (
                <section className="rounded-[10px] border border-line bg-card p-4">
                  <p className="eyebrow">Repository topics</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {resource.githubTopics.slice(0, 12).map((topic) => (
                      <span
                        key={topic}
                        className="rounded bg-[#202024] px-1.5 py-0.5 text-xs text-muted"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              <Link
                href={breadcrumbHref}
                className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2.5 text-xs text-muted transition-colors hover:border-accent-deep hover:text-accent"
              >
                <BookOpen size={13} /> Back to {breadcrumb.toLowerCase()}
              </Link>
            </div>
          </aside>
        </div>

        {data.relatedResources.length > 0 ? (
          <section className="mt-14 border-t border-line pt-8">
            <h2 className="h2 mb-4">
              More in {resource.categoryName ?? "the library"}
            </h2>
            <ResourceGrid resources={data.relatedResources} showBookmark={Boolean(session)} />
          </section>
        ) : null}
      </div>
    </>
  );
}
