import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Layers3,
  Library,
  Route,
  Search as SearchIcon,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchRecorder } from "@/components/search/search-recorder";
import { ClearSearchHistoryButton } from "@/components/search/clear-history-button";
import { getSession } from "@/lib/auth/session";
import { articleKindLabel, typeLabel } from "@/lib/format";
import { recentSearches, unifiedSearch } from "@/services/search";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search Monarch roadmaps, topics, resources, and field notes from one place.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const raw = await searchParams;
  const q = (Array.isArray(raw.q) ? raw.q[0] : raw.q)?.slice(0, 120) ?? "";
  const [session, results] = await Promise.all([
    getSession(),
    q ? unifiedSearch(q) : Promise.resolve(null),
  ]);
  const history = session && !q ? await recentSearches(session.user.id) : [];

  const total = results?.total ?? 0;

  return (
    <>
      <PageHeader
        eyebrow="Search"
        title="Find the thread."
        description="One index across roadmaps, topics, resources, and editorial. Search for a concept, a tool, a paper, or a guide."
      />
      <div className="shell-wide py-8 md:py-10">
        <form action="/search" className="flex max-w-2xl gap-2">
          <label className="relative flex-1">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              autoFocus
              placeholder="Search the field guide"
              className="input h-11 pl-9 text-sm"
              aria-label="Search Monarch"
            />
          </label>
          <button type="submit" className="btn btn-primary btn-lg">
            Search
          </button>
        </form>
        {q ? <SearchRecorder query={q} /> : null}

        {!q ? (
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <section>
              <h2 className="eyebrow mb-3">Try a search</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "context engineering",
                  "RAG",
                  "agent evaluation",
                  "vLLM",
                  "prompt injection",
                  "MCP",
                  "fine-tuning",
                  "inference",
                ].map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="chip"
                  >
                    {term}
                  </Link>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/roadmaps" className="btn btn-sm">
                  <Route size={13} /> Roadmaps
                </Link>
                <Link href="/library" className="btn btn-sm">
                  <Library size={13} /> Library
                </Link>
                <Link href="/github" className="btn btn-sm">
                  <Layers3 size={13} /> Repositories
                </Link>
              </div>
            </section>
            {session && history.length > 0 ? (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="eyebrow">Recent searches</h2>
                  <ClearSearchHistoryButton />
                </div>
                <div className="divide-y divide-line border-y border-line">
                  {history.map((item) => (
                    <Link
                      key={item.query}
                      href={`/search?q=${encodeURIComponent(item.query)}`}
                      className="flex items-center justify-between py-2.5 text-sm text-muted transition-colors hover:text-accent"
                    >
                      {item.query} <ArrowRight size={12} />
                    </Link>
                  ))}
                </div>
              </section>
            ) : (
              <section className="rounded-[10px] border border-line bg-card p-5">
                <p className="eyebrow">Sign in for history</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Recent searches, bookmarks, and progress sync to your account.
                  Search itself stays open without signing in.
                </p>
                <Link href="/sign-in?next=/search" className="btn btn-sm mt-4">
                  Sign in
                </Link>
              </section>
            )}
          </div>
        ) : total === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<SearchIcon size={22} />}
              title={`No matches for “${q}”`}
              description="Check the spelling or try a broader concept. You can also browse the library by category."
              action={
                <Link href="/library" className="btn">
                  Browse the library
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0 space-y-10">
              <p className="border-b border-line pb-3 text-xs text-muted">
                {total} results across roadmaps, topics, resources, and
                articles for “{q}”
              </p>

              {results?.topics.length ? (
                <Group title="Topics" href="/roadmaps" icon={<BookOpen size={13} />}>
                  {results.topics.map((topic) => (
                    <Link
                      key={topic.id}
                      href={`/topics/${topic.slug}`}
                      className="group flex items-start justify-between gap-4 border-b border-line py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium transition-colors group-hover:text-muted-strong">
                          {topic.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {topic.introduction}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {topic.roadmapTitle}
                        </p>
                      </div>
                      <ArrowRight size={13} className="mt-1 shrink-0 text-muted" />
                    </Link>
                  ))}
                </Group>
              ) : null}

              {results?.roadmaps.length ? (
                <Group title="Roadmaps" icon={<Route size={13} />}>
                  {results.roadmaps.map((roadmap) => (
                    <Link
                      key={roadmap.id}
                      href={`/roadmaps/${roadmap.slug}`}
                      className="group flex items-start justify-between gap-4 border-b border-line py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{roadmap.title}</p>
                        <p className="mt-1 text-xs text-muted">{roadmap.description}</p>
                      </div>
                      <ArrowRight size={13} className="mt-1 shrink-0 text-muted" />
                    </Link>
                  ))}
                </Group>
              ) : null}

              {results?.modules.length ? (
                <Group title="Modules" icon={<Layers3 size={13} />}>
                  {results.modules.map((module) => (
                    <Link
                      key={module.id}
                      href={`/roadmaps/${module.roadmapSlug}`}
                      className="group flex items-start justify-between gap-4 border-b border-line py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{module.title}</p>
                        <p className="mt-1 text-xs text-muted">
                          {module.description}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {module.roadmapTitle}
                        </p>
                      </div>
                      <ArrowRight size={13} className="mt-1 shrink-0 text-muted" />
                    </Link>
                  ))}
                </Group>
              ) : null}

              {results?.resources.length ? (
                <Group title="Resources" icon={<Library size={13} />}>
                  {results.resources.map((resource) => (
                    <Link
                      key={resource.id}
                      href={`/library/${resource.slug}`}
                      className="group flex items-start gap-3 border-b border-line py-3"
                    >
                      <span className="mt-0.5 shrink-0 rounded border border-line px-1.5 py-0.5 text-xs uppercase tracking-[0.12em] text-muted">
                        {typeLabel(resource.type)}
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-medium">
                          {resource.title}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-muted">
                          {resource.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </Group>
              ) : null}

              {results?.articles.length ? (
                <Group title="Field notes" icon={<FileText size={13} />}>
                  {results.articles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/blog/${article.slug}`}
                      className="group flex items-start justify-between gap-4 border-b border-line py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{article.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {article.excerpt}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {articleKindLabel(article.kind)}
                        </p>
                      </div>
                      <ArrowRight size={13} className="mt-1 shrink-0 text-muted" />
                    </Link>
                  ))}
                </Group>
              ) : null}

            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-[84px] space-y-4">
                <div className="rounded-[10px] border border-line bg-card p-4">
                  <p className="eyebrow">Search scope</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Full-text search over roadmap descriptions, topic explanations,
                    resource metadata, and editorial content.
                  </p>
                </div>
                <Link
                  href="/library"
                  className="flex items-center justify-between rounded-[10px] border border-line px-3 py-2.5 text-xs text-muted transition-colors hover:border-accent-deep hover:text-accent"
                >
                  Browse by category <ArrowRight size={12} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}

function Group({
  title,
  icon,
  children,
  href,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  href?: string;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="eyebrow flex items-center gap-2">
          {icon} {title}
        </h2>
        {href ? (
          <Link href={href} className="text-xs text-muted hover:text-accent">
            Browse
          </Link>
        ) : null}
      </div>
      <div className="border-t border-line">{children}</div>
    </section>
  );
}
