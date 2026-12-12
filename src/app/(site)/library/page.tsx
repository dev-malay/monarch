import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Library, Search } from "lucide-react";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { getSession } from "@/lib/auth/session";
import { difficulties, resourceTypes } from "@/config/site";
import { getCategoriesWithCounts, listResources } from "@/services/resources";
import { listFeaturedCollections } from "@/services/content";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = {
  title: "Resource library",
  description:
    "A curated library of AI engineering documentation, papers, courses, tutorials, tools, repositories, and videos.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function hrefFor(
  current: SearchParams,
  updates: Record<string, string | null>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    const normalized = first(value);
    if (normalized) params.set(key, normalized);
  }
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
  }
  params.delete("page");
  const query = params.toString();
  return query ? `/library?${query}` : "/library";
}

const typeValues: Set<string> = new Set(resourceTypes.map((type) => type.value));
const difficultyValues: Set<string> = new Set(difficulties.map((item) => item.value));

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const q = first(raw.q)?.slice(0, 120) ?? "";
  const category = first(raw.category) ?? "";
  const type = first(raw.type) ?? "";
  const difficulty = first(raw.difficulty) ?? "";
  const language = first(raw.language) ?? "all";
  const sort = first(raw.sort) ?? "newest";
  const page = Math.max(1, Number(first(raw.page) ?? 1) || 1);

  const [session, categories, collections] = await Promise.all([
    getSession(),
    getCategoriesWithCounts(),
    listFeaturedCollections(),
  ]);

  const result = await listResources(
    {
      q: q || undefined,
      category: category || undefined,
      type: typeValues.has(type) ? type : undefined,
      difficulty: difficultyValues.has(difficulty) ? difficulty : undefined,
      language: language === "en" || language === "hi" ? language : "all",
      sort: ["newest", "featured", "title", "stars"].includes(sort)
        ? (sort as "newest" | "featured" | "title" | "stars")
        : "newest",
      page,
      perPage: 24,
    },
    session?.user.id,
  );

  const paginationParams = {
    q: q || undefined,
    category: category || undefined,
    type: type || undefined,
    difficulty: difficulty || undefined,
    language: language !== "all" ? language : undefined,
    sort: sort !== "newest" ? sort : undefined,
  };

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Everything worth reading, in one index."
        description="Documentation, papers, courses, repositories, tools, and videos for AI engineering. Filter by category, format, difficulty, and language. Every entry links to its original source."
      />

      <div className="shell-wide py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form action="/library" className="flex w-full max-w-md gap-2">
            <label className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search titles, sources, creators"
                className="input pl-8"
                aria-label="Search resources"
              />
            </label>
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              name="type"
              ariaLabel="Resource type"
              value={type || "all"}
              options={[
                { value: "all", label: "All formats" },
                ...resourceTypes.map((item) => ({
                  value: item.value,
                  label: item.label,
                })),
              ]}
            />
            <FilterSelect
              name="difficulty"
              ariaLabel="Difficulty"
              value={difficulty || "all"}
              options={[
                { value: "all", label: "All levels" },
                ...difficulties.map((item) => ({ value: item.value, label: item.label })),
              ]}
            />
            <FilterSelect
              name="language"
              ariaLabel="Language"
              value={language || "all"}
              options={[
                { value: "all", label: "All languages" },
                { value: "en", label: "English" },
                { value: "hi", label: "Hindi" },
              ]}
            />
            <FilterSelect
              name="sort"
              ariaLabel="Sort"
              value={sort}
              options={[
                { value: "newest", label: "Newest" },
                { value: "featured", label: "Featured first" },
                { value: "title", label: "Title A–Z" },
                { value: "stars", label: "Most stars" },
              ]}
            />
          </div>
        </div>

        <div className="mb-7 flex flex-wrap gap-1.5">
          <Link
            href={hrefFor(raw, { category: null })}
            className={`chip ${!category ? "chip-active" : ""}`}
          >
            All categories
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={hrefFor(raw, { category: item.slug })}
              className={`chip ${category === item.slug ? "chip-active" : ""}`}
            >
              {item.name}
              <span className="text-[10px] opacity-60">{item.count}</span>
            </Link>
          ))}
        </div>

        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
          <p className="text-[12px] text-muted">
            {result.total} {pluralize(result.total, "resource")}
            {category
              ? ` in ${categories.find((item) => item.slug === category)?.name ?? category}`
              : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          <p className="hidden text-[11px] text-[#5f5f5f] sm:block">
            Page {result.page} of {result.totalPages}
          </p>
        </div>

        {result.items.length > 0 ? (
          <>
            <ResourceGrid resources={result.items} priorityCount={4} />
            <Pagination
              basePath="/library"
              page={result.page}
              totalPages={result.totalPages}
              params={paginationParams}
            />
          </>
        ) : (
          <EmptyState
            icon={<Library size={22} />}
            title="No resources match those filters"
            description="Try a broader category, a different format, or clear the search. The library is intentionally selective, but it is not tiny."
            action={
              <Link href="/library" className="btn">
                Clear filters
              </Link>
            }
          />
        )}

        {collections.length > 0 ? (
          <section className="mt-14 border-t border-line pt-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="text-[18px] font-medium tracking-[-0.02em]">
                  Curated starting points
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">
                  Short lists assembled around a concrete goal.
                </p>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {collections.slice(0, 3).map((collection) => (
                <Link
                  key={collection.id}
                  href={`/library/collections/${collection.slug}`}
                  className="card group flex flex-col p-4"
                >
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[#666]">
                    {collection.count} resources
                  </span>
                  <h3 className="mt-3 text-[16px] font-medium">{collection.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted">
                    {collection.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] text-[#8a8a8a]">
                    Open collection <ArrowRight size={11} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
