import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { ArrowUpRight, Code2, Microscope, Search, Star } from "lucide-react";
import { repoLabel } from "@/components/atlas/atlas-card";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { getSession } from "@/lib/auth/session";
import { refreshStaleGithubResources } from "@/lib/github";
import { formatMinutes } from "@/lib/format";
import { listAtlas } from "@/services/atlas";
import { getGithubLanguages, listResources } from "@/services/resources";

export const metadata: Metadata = {
  title: "GitHub repositories",
  description:
    "A curated index of AI engineering repositories, with real GitHub metadata, stars, languages, and notes on why each belongs.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function GithubPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const q = first(raw.q)?.slice(0, 120) ?? "";
  const language = first(raw.language) ?? "";
  const sort = first(raw.sort) ?? "stars";
  const page = Math.max(1, Number(first(raw.page) ?? 1) || 1);

  const [session, languages] = await Promise.all([
    getSession(),
    getGithubLanguages(),
  ]);

  const featuredAtlas = await listAtlas(
    { featuredOnly: true, limit: 3 },
    session?.user.id,
  );

  const result = await listResources(
    {
      type: "github",
      q: q || undefined,
      githubLanguage: language || undefined,
      sort: ["newest", "title", "stars", "featured"].includes(sort)
        ? (sort as "newest" | "title" | "stars" | "featured")
        : "stars",
      page,
      perPage: 24,
    },
    session?.user.id,
  );

  // Refresh a few stale repository records after the response is sent. Failures
  // (rate limits, network) leave cached values untouched.
  after(async () => {
    try {
      await refreshStaleGithubResources(4);
    } catch (error) {
      console.error("GitHub metadata refresh skipped", error);
    }
  });

  return (
    <>
      <PageHeader
        eyebrow="GitHub index"
        title="Repositories worth reading."
        description="Code is often the clearest documentation in this field. These are implementation references, frameworks, inference runtimes, tracing tools, and examples we would actually open. Stars and languages come from the GitHub API and are cached for 12 hours."
        actions={
          <div className="flex items-center gap-2 text-xs text-muted">
            <Code2 size={14} /> {result.total} repositories
          </div>
        }
      />
      {featuredAtlas.length > 0 ? (
        <section className="border-b border-line bg-card">
          <div className="shell-wide py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow flex items-center gap-2">
                  <Microscope size={13} /> Repo Atlas
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Guided tours through the code behind selected repositories:
                  architecture first, five files in order, checkpoints, and a
                  small build mission.
                </p>
              </div>
              <Link href="/atlas" className="btn btn-sm shrink-0">
                All Atlas guides <ArrowUpRight size={13} />
              </Link>
            </div>
            <div className="mt-4 grid gap-2 md:grid-cols-3">
              {featuredAtlas.map((atlas) => (
                <Link
                  key={atlas.id}
                  href={`/atlas/${atlas.slug}`}
                  className="group flex items-start justify-between gap-3 rounded-lg border border-line bg-black px-3.5 py-3 transition-colors hover:border-accent-deep"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-white transition-colors group-hover:text-accent">
                      {atlas.title}
                    </span>
                    <span className="mt-1 block truncate text-xs text-muted">
                      {repoLabel(atlas.resource)} ·{" "}
                      {formatMinutes(atlas.estimatedMinutes)}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    className="mt-0.5 shrink-0 text-muted transition-colors group-hover:text-accent"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="shell-wide py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form action="/github" className="flex w-full max-w-md gap-2">
            <label className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search repositories by name, owner, purpose"
                className="input pl-8"
                aria-label="Search repositories"
              />
            </label>
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              name="language"
              ariaLabel="Repository language"
              value={language || "all"}
              options={[
                { value: "all", label: "All languages" },
                ...languages.map((item) => ({ value: item, label: item })),
              ]}
            />
            <FilterSelect
              name="sort"
              ariaLabel="Sort repositories"
              value={sort}
              options={[
                { value: "stars", label: "Most stars" },
                { value: "newest", label: "Recently added" },
                { value: "featured", label: "Featured first" },
                { value: "title", label: "Title A–Z" },
              ]}
            />
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between border-b border-line pb-3 text-xs text-muted">
          <p>
            {result.total} {result.total === 1 ? "repository" : "repositories"}
            {language ? ` in ${language}` : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          <p className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
            <Star size={11} /> Live metadata, cached
          </p>
        </div>

        {result.items.length > 0 ? (
          <>
            <ResourceGrid resources={result.items} priorityCount={4} />
            <Pagination
              basePath="/github"
              page={result.page}
              totalPages={result.totalPages}
              params={{
                q: q || undefined,
                language: language || undefined,
                sort: sort !== "stars" ? sort : undefined,
              }}
            />
          </>
        ) : (
          <EmptyState
            icon={<Code2 size={22} />}
            title="No repositories match"
            description="Try a different language, a shorter query, or clear the filters."
            action={
              <Link href="/github" className="btn">
                Clear filters
              </Link>
            }
          />
        )}
      </div>
    </>
  );
}
